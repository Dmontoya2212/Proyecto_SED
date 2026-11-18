#!/usr/bin/env bash
set -e

START_TIME=$(date +%s)
APP_DIR="/opt/retromarket"
APP_USER="retroapp"
REPO_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "[1/8] Instalando paquetes base, Nginx y UFW..."
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg git nginx ufw

echo "[2/8] Verificando e instalando Node.js 20 LTS y Docker Engine..."
if ! command -v node &> /dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

if ! command -v docker &> /dev/null; then
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo rm -f /etc/apt/keyrings/docker.gpg
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
  sudo chmod a+r /etc/apt/keyrings/docker.gpg
  echo \
    "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
    $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
    sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  sudo apt-get update
  sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
  sudo systemctl enable --now docker
fi

echo "[3/8] Configurando usuario de sistema sin privilegios ($APP_USER)..."
if ! id "$APP_USER" &>/dev/null; then
  sudo useradd --system --create-home --shell /usr/sbin/nologin "$APP_USER"
fi
sudo mkdir -p "/home/$APP_USER"
sudo chown -R "$APP_USER":"$APP_USER" "/home/$APP_USER"

echo "[4/8] Desplegando proyecto en $APP_DIR y preparando carpeta uploads..."
sudo rm -rf "$APP_DIR"
sudo mkdir -p "$APP_DIR"
sudo cp -r "$REPO_DIR"/. "$APP_DIR"/
sudo rm -rf "$APP_DIR/backend/node_modules"
sudo mkdir -p "$APP_DIR/backend/uploads"
sudo chown -R "$APP_USER":"$APP_USER" "$APP_DIR"

echo "[5/8] Instalando dependencias de produccion con npm ci..."
cd "$APP_DIR/backend"
sudo -u "$APP_USER" HOME="/home/$APP_USER" npm ci

echo "[6/8] Levantando PostgreSQL 16 en Docker y cargando schema + seed..."
if [ -f "$REPO_DIR/postgres16.tar" ]; then
  echo "Imagen offline detectada (postgres16.tar), cargando en Docker..."
  sudo docker load -i "$REPO_DIR/postgres16.tar"
fi

cd "$REPO_DIR"
sudo docker compose down -v 2>/dev/null || true
cd "$APP_DIR"
sudo docker compose down -v 2>/dev/null || true
sudo docker rm -f retromarket-db 2>/dev/null || true
sudo docker compose up -d

echo "Esperando a que PostgreSQL acepte conexiones..."
until sudo docker exec retromarket-db pg_isready -U retro -d retromarket &>/dev/null; do
  sleep 2
done

sudo docker exec -i retromarket-db psql -U retro -d retromarket < "$APP_DIR/backend/src/db/schema.sql"
cd "$APP_DIR/backend"
sudo -u "$APP_USER" HOME="/home/$APP_USER" node src/db/seed.js

echo "[7/8] Configurando servicio systemd (retromarket.service)..."
sudo tee /etc/systemd/system/retromarket.service > /dev/null <<SERVICE
[Unit]
Description=RetroMarket Node.js Service
After=network.target docker.service
Requires=docker.service

[Service]
Type=simple
User=$APP_USER
Group=$APP_USER
WorkingDirectory=$APP_DIR/backend
ExecStart=/usr/bin/node src/server.js
Restart=on-failure
Environment=NODE_ENV=production
Environment=HOME=/home/$APP_USER

[Install]
WantedBy=multi-user.target
SERVICE

sudo systemctl daemon-reload
sudo systemctl enable --now retromarket.service
sudo systemctl restart retromarket.service

echo "[8/8] Configurando Nginx (:80 y :8080 -> :3000) y Firewall vulnerable..."
sudo tee /etc/nginx/sites-available/retromarket > /dev/null <<'NGINX'
server {
    listen 80;
    listen 8080;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
NGINX

sudo ln -sf /etc/nginx/sites-available/retromarket /etc/nginx/sites-enabled/retromarket
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp comment 'SSH'
sudo ufw allow 80/tcp comment 'Nginx HTTP'
# Reglas mal configuradas a proposito (Vulnerabilidad de puertos abiertos):
sudo ufw allow 3000/tcp comment 'VULN: Node directo sin Nginx'
sudo ufw allow 5432/tcp comment 'VULN: PostgreSQL directo estandar'
sudo ufw allow 5433/tcp comment 'VULN: PostgreSQL puerto alternativo'
sudo ufw allow 8080/tcp comment 'VULN: Servicio extra expuesto en Nginx'
sudo ufw --force enable

sleep 2
END_TIME=$(date +%s)
ELAPSED=$((END_TIME - START_TIME))

echo "=========================================================="
echo "Instalacion completada en ${ELAPSED} segundos."
echo "Verificacion de endpoints (/ y /productos):"
echo " - Nginx (:80)   HTTP $(curl -s -o /dev/null -w '%{http_code}' http://localhost/productos)"
echo " - Node (:3000)  HTTP $(curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/productos)"
echo " - Extra (:8080) HTTP $(curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/productos)"
echo "=========================================================="

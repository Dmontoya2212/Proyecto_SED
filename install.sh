#!/usr/bin/env bash
set -e

APP_DIR="/opt/retromarket"
APP_USER="retroapp"
REPO_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "[1/7] Verificando e instalando paquetes base, Nginx y UFW..."
sudo apt-get update
sudo apt-get install -y curl git nginx ufw ca-certificates gnupg

if ! command -v node &> /dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

echo "[2/7] Configurando usuario dedicado sin privilegios ($APP_USER)..."
if ! id "$APP_USER" &>/dev/null; then
  sudo useradd --system --create-home --shell /usr/sbin/nologin "$APP_USER"
fi
sudo mkdir -p "/home/$APP_USER"
sudo chown -R "$APP_USER":"$APP_USER" "/home/$APP_USER"

echo "[3/7] Desplegando archivos en $APP_DIR y limpiando node_modules previos..."
sudo rm -rf "$APP_DIR"
sudo mkdir -p "$APP_DIR"
sudo cp -r "$REPO_DIR"/. "$APP_DIR"/
sudo rm -rf "$APP_DIR/backend/node_modules"
sudo mkdir -p "$APP_DIR/backend/uploads"
sudo chown -R "$APP_USER":"$APP_USER" "$APP_DIR"

echo "[4/7] Instalando dependencias de Node.js con npm ci..."
cd "$APP_DIR/backend"
sudo -u "$APP_USER" HOME="/home/$APP_USER" npm ci

echo "[5/7] Levantando PostgreSQL en Docker y cargando esquema + seeds..."
cd "$REPO_DIR"
sudo docker compose down -v 2>/dev/null || true
cd "$APP_DIR"
sudo docker compose down -v 2>/dev/null || true
sudo docker rm -f retromarket-db 2>/dev/null || true
sudo docker compose up -d

echo "Esperando a que PostgreSQL inicie..."
until sudo docker exec retromarket-db pg_isready -U retro -d retromarket &>/dev/null; do
  sleep 2
done

sudo docker exec -i retromarket-db psql -U retro -d retromarket < "$APP_DIR/backend/src/db/schema.sql"
cd "$APP_DIR/backend"
sudo -u "$APP_USER" HOME="/home/$APP_USER" node src/db/seed.js

echo "[6/7] Configurando y arrancando servicio systemd (retromarket.service)..."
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

echo "[7/7] Configurando Nginx (:80 -> :3000) y Firewall vulnerable..."
sudo tee /etc/nginx/sites-available/retromarket > /dev/null <<'NGINX'
server {
    listen 80;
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
sudo ufw allow 8080/tcp comment 'VULN: Servicio extra expuesto'
sudo ufw --force enable

echo "Instalación finalizada con éxito."

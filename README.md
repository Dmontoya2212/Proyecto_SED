# RetroMarket

Marketplace web de consolas, juegos y accesorios retro. Proyecto grupal de Seguridad en Entornos de Desarrollo.

## Tecnologías

- Backend: Node.js con Express 5
- Base de datos: PostgreSQL 16 en Docker
- Frontend: HTML, CSS y JavaScript sin frameworks
- Autenticación: sesiones con express-session y contraseñas con bcrypt

## Roles

- Comprador: ve el catálogo, arma su bolsa y genera facturas.
- Vendedor: administra sus propios productos.
- Administrador: gestiona usuarios y productos.

## Requisitos

- Node.js 20 o superior
- Docker Desktop

## Instalación

1. Clonar el repositorio y entrar a la carpeta.

2. Levantar la base de datos:

```
docker compose up -d
```

3. Cargar el esquema (PowerShell):

```
Get-Content -Encoding UTF8 backend/src/db/schema.sql | docker exec -i retromarket-db psql -U retro -d retromarket
```

En Linux o Mac:

```
docker exec -i retromarket-db psql -U retro -d retromarket < backend/src/db/schema.sql
```

4. Instalar dependencias y cargar los datos de prueba:

```
cd backend
npm install
node src/db/seed.js
```

5. Iniciar el servidor:

```
npm run dev
```

En PowerShell, si npm está bloqueado, usar `npm.cmd` en lugar de `npm`.

6. Abrir http://localhost:3000

## Estructura

- `backend/src`: rutas, servicios, repositorios y base de datos
- `frontend`: páginas, estilos y scripts
- `docker-compose.yml`: base de datos PostgreSQL

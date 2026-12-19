# GlowToGo

Catalogo web para GlowToGo (cosmeticos, maquillaje y accesorios).

## Estructura
- `backend/` API REST (Node.js + Express + MySQL)
- `frontend/` Web publica + panel admin (React)
- `docs/` Documentacion

## Configuracion previa al despliegue
1. Copiar variables de entorno:
   - `backend/.env.example` -> `backend/.env`
   - `frontend/.env.example` -> `frontend/.env`
2. Backend en produccion (`NODE_ENV=production`):
   - `FRONTEND_URL`: URL publica HTTPS de Static Web Apps.
   - `JWT_SECRET`: valor aleatorio de 32+ caracteres (no placeholders).
   - `COOKIE_SECURE=true`, `COOKIE_SAMESITE=lax` (o `none` con `COOKIE_SECURE=true`).
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`: datos de Azure MySQL Flexible Server.
   - `DB_SSL=true` y, si hace falta, `DB_SSL_CA=./certs/DigiCertGlobalRootCA.crt.pem`.
   - No usar `localhost` en `FRONTEND_URL` ni `DB_HOST`.
3. Frontend en produccion: `VITE_API_URL=https://<api>/api`.
4. Antes de cargar `backend/sql/seed.sql`, reemplazar el `password_hash` del admin con `npm run hash:admin <clave-segura>` desde `backend/`.
5. En la BD de despliegue ejecutar `schema.sql` y luego `seed.sql`. El seed incluye admin, tipos y marcas; el catalogo real se carga aparte.
6. Verificar `GET /api/health` y luego `/admin`.

## Despliegue automatico
Workflow: `.github/workflows/deploy.yml` (push a `main` o ejecucion manual).

Secretos de GitHub requeridos:
- `AZURE_WEBAPP_NAME`: nombre del App Service del backend.
- `AZURE_WEBAPP_PUBLISH_PROFILE`: publish profile del App Service.
- `AZURE_STATIC_WEB_APPS_API_TOKEN`: deployment token del Static Web App.
- `VITE_API_URL`: URL publica de la API, terminada en `/api`.

Variables opcionales de GitHub: `VITE_WHATSAPP_PHONE`, `VITE_WHATSAPP_DEFAULT_MESSAGE`, `VITE_CATALOG_PAGE_SIZE`, `VITE_PLACEHOLDER_IMAGE`.

App Service (Linux, Node 24 LTS): configurar runtime con `az webapp config set --resource-group <rg> --name <api> --runtime "NODE:24-lts"` y cargar como app settings las mismas variables de produccion de `backend/.env.example`. El start command es `npm start` desde `backend/package.json`.

## Hosting (Azure for Students)
- Frontend: Azure Static Web Apps (Free, `eastus2`) — `https://proud-desert-0a70b060f.6.azurestaticapps.net`
- Backend: Azure App Service (F1 Linux, Node 24 LTS, `eastus2`) — `https://glowtogo-api-f678b3.azurewebsites.net/api`
- Base de datos: Azure Database for MySQL Flexible Server (Burstable B1ms, `chilecentral`)
- Nota: la suscripción tiene política `sys.regionrestriction` (regiones permitidas: `chilecentral`, `mexicocentral`, `eastus2`, `southcentralus`, `northcentralus`).

## Notas
- MVP de imagenes: URLs de referencia (Cloudinary queda preparado para fase posterior).
- El acceso admin existe solo en `/admin` y se valida en backend.
- La disponibilidad es por variante (`disponible`: 1/0); el campo `stock` no se usa.
- Scripts SQL: `schema.sql` (estructura), `seed.sql` (admin/tipos/marcas) y `cleanup_placeholders.sql` (limpieza local).

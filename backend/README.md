# GlowToGo Backend

## Setup local
```bash
npm install
Copy-Item .env.example .env
```
Configura `.env` (DB_*, JWT_SECRET).

## DB
Ejecutar en MySQL:
```sql
SOURCE sql/schema.sql;
SOURCE sql/seed.sql;
```

## Run
```bash
npm run dev
```
API: `http://localhost:4000/api/health`

## Pre-deploy
- `NODE_ENV=production` exige `FRONTEND_URL` HTTPS publico, `JWT_SECRET` aleatorio de 32+ caracteres, `COOKIE_SECURE=true` y `DB_SSL=true`.
- No usar `localhost` en `FRONTEND_URL` ni `DB_HOST`.
- Cambiar el `password_hash` del admin en `sql/seed.sql` con `npm run hash:admin <clave-segura>`.
- Cargar `schema.sql` y `seed.sql` en la BD de Azure. El contenido real se carga despues desde el panel admin o un seed separado.
- Verificar `GET /api/health`.
- El deploy usa `.github/workflows/deploy.yml`; los secretos se configuran en GitHub, no en este repositorio.

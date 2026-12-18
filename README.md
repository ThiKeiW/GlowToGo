# GlowToGo

Catalogo web para GlowToGo (cosmeticos, maquillaje y accesorios).

## Estructura
- `backend/` API REST (Node.js + Express + MySQL)
- `frontend/` Web publica + panel admin (React)
- `docs/` Documentacion
- `plan_glowtogo.md` Plan del proyecto

## Configuracion
1. Copiar variables de entorno:
   - `backend/.env.example` -> `backend/.env`
   - `frontend/.env.example` -> `frontend/.env`
2. Ajustar credenciales de MySQL/Azure y secretos.
3. Si se cargaron datos de prueba en local, ejecutar `backend/sql/cleanup_placeholders.sql`.

## Hosting objetivo (Azure, plan estudiante)
- Frontend: Azure Static Web Apps (Free)
- Backend: Azure App Service (F1)
- Base de datos: Azure Database for MySQL Flexible Server (Brazil South)

## Notas
- MVP de imagenes: URLs de referencia (Cloudinary queda preparado para fase posterior).
- El acceso admin existe solo en `/admin` y se valida en backend.
- La disponibilidad es por variante (`disponible`: 1/0); el campo `stock` no se usa.
- Scripts SQL: `schema.sql` (estructura), `seed.sql` (admin/tipos) y `cleanup_placeholders.sql` (limpieza local).

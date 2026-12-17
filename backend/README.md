# GlowToGo Backend

## Setup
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

# GlowToGo - Script de prueba (placeholder)
Ejecutar solo en local/desarrollo (NO produccion).

Requisitos:
- Haber ejecutado `schema.sql` y `seed.sql`
- Si la BD ya tenia `stock`, ejecutar antes `migrate_stock_to_disponible.sql`

Ejecutar:
```sql
SOURCE backend/sql/seed_test.sql;
```

Carga datos placeholder para probar:
- marcas (con logo/imagen)
- productos por marca/tipo
- variantes con color y disponibilidad (`disponible`: 1/0; incluye no disponible)
- imagenes por variante (URLs placehold.co)

El script es idempotente (usa `WHERE NOT EXISTS`) y termina con un conteo por tabla.

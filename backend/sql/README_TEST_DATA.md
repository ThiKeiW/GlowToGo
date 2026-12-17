# GlowToGo - Script de prueba (placeholder)
Ejecutar solo en local/desarrollo (NO produccion).

Requisitos:
- Haber ejecutado `schema.sql` y `seed.sql`

Ejecutar:
```sql
SOURCE backend/sql/seed_test.sql;
```

Carga datos placeholder para probar:
- marcas (con logo/imagen)
- productos por marca/tipo
- variantes con color y stock (incluye agotado)
- imagenes por variante (URLs placehold.co)

El script es idempotente (usa `WHERE NOT EXISTS`) y termina con un conteo por tabla.

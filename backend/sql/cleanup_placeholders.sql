-- Limpieza local de datos de prueba. No afecta administradores ni tipos.
START TRANSACTION;

DELETE v
FROM variantes v
JOIN productos p ON p.id = v.producto_id
WHERE p.nombre LIKE 'Glow Lab%'
   OR p.nombre LIKE 'Luna Makeup%'
   OR p.nombre LIKE 'Bruma Natural%'
   OR p.imagen_url LIKE '%placehold.co%'
   OR p.descripcion LIKE '%placehold.co%'
   OR v.imagen_url LIKE '%placehold.co%';

DELETE p
FROM productos p
WHERE p.nombre LIKE 'Glow Lab%'
   OR p.nombre LIKE 'Luna Makeup%'
   OR p.nombre LIKE 'Bruma Natural%'
   OR p.imagen_url LIKE '%placehold.co%'
   OR p.descripcion LIKE '%placehold.co%';

DELETE FROM marcas
WHERE nombre IN ('Glow Lab', 'Luna Makeup', 'Bruma Natural')
  AND NOT EXISTS (SELECT 1 FROM productos p WHERE p.marca_id = marcas.id);

COMMIT;

SELECT
  (SELECT COUNT(*) FROM administradores) AS administradores,
  (SELECT COUNT(*) FROM tipos) AS tipos,
  (SELECT COUNT(*) FROM marcas) AS marcas,
  (SELECT COUNT(*) FROM productos) AS productos,
  (SELECT COUNT(*) FROM productos WHERE imagen_url LIKE '%placehold.co%' OR descripcion LIKE '%placehold.co%') AS productos_con_placeholder;

-- ============================================================
-- GlowToGo - MIGRACION: stock -> disponible
-- Ejecutar una sola vez sobre una BD que ya tenga el campo stock.
-- En una BD nueva usar directamente schema.sql (ya trae disponible).
-- ============================================================
USE glowtogo;

SELECT COUNT(*) INTO @has_stock
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'variantes' AND COLUMN_NAME = 'stock';

SELECT COUNT(*) INTO @has_disponible
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'variantes' AND COLUMN_NAME = 'disponible';

SET @sql = IF(@has_disponible = 0,
  'ALTER TABLE variantes ADD COLUMN disponible BOOLEAN NOT NULL DEFAULT TRUE AFTER color',
  'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF(@has_stock = 1,
  'UPDATE variantes SET disponible = CASE WHEN stock > 0 THEN 1 ELSE 0 END',
  'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF(@has_stock = 1,
  'ALTER TABLE variantes DROP COLUMN stock',
  'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT id, color, disponible, activo FROM variantes ORDER BY id;

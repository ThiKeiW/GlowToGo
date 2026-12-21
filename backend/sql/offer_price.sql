SET @col = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND COLUMN_NAME = 'precio_oferta');
SET @sql = IF(@col = 0, 'ALTER TABLE productos ADD COLUMN precio_oferta DECIMAL(10,2) NULL AFTER precio', 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
UPDATE catalog_meta SET version = version + 1 WHERE id = 1;

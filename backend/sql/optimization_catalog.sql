CREATE TABLE IF NOT EXISTS catalog_meta (
  id TINYINT PRIMARY KEY,
  version BIGINT NOT NULL DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO catalog_meta (id, version) VALUES (1, 1) ON DUPLICATE KEY UPDATE id = id;

SET @idx = (SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND INDEX_NAME = 'idx_productos_activo_created');
SET @sql = IF(@idx = 0, 'CREATE INDEX idx_productos_activo_created ON productos (activo, created_at, id)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @idx = (SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND INDEX_NAME = 'idx_productos_marca_activo_created');
SET @sql = IF(@idx = 0, 'CREATE INDEX idx_productos_marca_activo_created ON productos (marca_id, activo, created_at, id)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @idx = (SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND INDEX_NAME = 'idx_productos_tipo_activo_created');
SET @sql = IF(@idx = 0, 'CREATE INDEX idx_productos_tipo_activo_created ON productos (tipo_id, activo, created_at, id)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @idx = (SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'variantes' AND INDEX_NAME = 'idx_variantes_producto_activo_disponible');
SET @sql = IF(@idx = 0, 'CREATE INDEX idx_variantes_producto_activo_disponible ON variantes (producto_id, activo, disponible)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @idx = (SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'imagenes' AND INDEX_NAME = 'idx_imagenes_variante_orden');
SET @sql = IF(@idx = 0, 'CREATE INDEX idx_imagenes_variante_orden ON imagenes (variante_id, orden, id)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

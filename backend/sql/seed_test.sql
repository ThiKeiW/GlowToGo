-- ============================================================
-- GlowToGo - DATOS DE PRUEBA (PLACEHOLDER)
-- SOLO para probar funcionalidades en entorno local/desarrollo.
-- NO ejecutar en produccion.
-- Requiere haber ejecutado antes: schema.sql y seed.sql
-- Si tu BD ya tenia el campo stock, ejecuta antes: migrate_stock_to_disponible.sql
-- ============================================================
USE glowtogo;
START TRANSACTION;

-- Marcas de prueba
INSERT INTO marcas (nombre, texto, logo_url, imagen_url)
SELECT 'GlowLab', 'Color y cuidado diario para tu rutina.', 
       'https://placehold.co/200x200/f7e8e7/b85f70?text=GlowLab',
       'https://placehold.co/1200x600/f7e8e7/b85f70?text=GlowLab'
WHERE NOT EXISTS (SELECT 1 FROM marcas WHERE nombre = 'GlowLab');

INSERT INTO marcas (nombre, texto, logo_url, imagen_url)
SELECT 'LumiSkin', 'Skincare suave para brillo natural.',
       'https://placehold.co/200x200/eaf3f0/5f8f84?text=LumiSkin',
       'https://placehold.co/1200x600/eaf3f0/5f8f84?text=LumiSkin'
WHERE NOT EXISTS (SELECT 1 FROM marcas WHERE nombre = 'LumiSkin');

INSERT INTO marcas (nombre, texto, logo_url, imagen_url)
SELECT 'Aura Accessories', 'Accesorios para completar tu look.',
       'https://placehold.co/200x200/f3efe8/8a7a5f?text=Aura',
       'https://placehold.co/1200x600/f3efe8/8a7a5f?text=Aura'
WHERE NOT EXISTS (SELECT 1 FROM marcas WHERE nombre = 'Aura Accessories');

-- Tipos (por si no existen)
INSERT INTO tipos (nombre) SELECT 'Maquillaje' WHERE NOT EXISTS (SELECT 1 FROM tipos WHERE nombre='Maquillaje');
INSERT INTO tipos (nombre) SELECT 'Skincare'   WHERE NOT EXISTS (SELECT 1 FROM tipos WHERE nombre='Skincare');
INSERT INTO tipos (nombre) SELECT 'Accesorios' WHERE NOT EXISTS (SELECT 1 FROM tipos WHERE nombre='Accesorios');

-- IDs de referencia
SET @marca_glowlab = (SELECT id FROM marcas WHERE nombre = 'GlowLab' LIMIT 1);
SET @marca_lumiskin = (SELECT id FROM marcas WHERE nombre = 'LumiSkin' LIMIT 1);
SET @marca_aura = (SELECT id FROM marcas WHERE nombre = 'Aura Accessories' LIMIT 1);
SET @tipo_maquillaje = (SELECT id FROM tipos WHERE nombre = 'Maquillaje' LIMIT 1);
SET @tipo_skincare = (SELECT id FROM tipos WHERE nombre = 'Skincare' LIMIT 1);
SET @tipo_accesorios = (SELECT id FROM tipos WHERE nombre = 'Accesorios' LIMIT 1);

-- Productos de prueba
INSERT INTO productos (nombre, descripcion, precio, marca_id, tipo_id, activo)
SELECT 'Labial Velvet Mate', 'Labial de acabado mate con textura suave. Producto de prueba.', 39.90, @marca_glowlab, @tipo_maquillaje, 1
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Labial Velvet Mate' AND marca_id = @marca_glowlab);

INSERT INTO productos (nombre, descripcion, precio, marca_id, tipo_id, activo)
SELECT 'Rubor Soft Glow', 'Rubor en polvo de tono natural. Producto de prueba.', 45.00, @marca_glowlab, @tipo_maquillaje, 1
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Rubor Soft Glow' AND marca_id = @marca_glowlab);

INSERT INTO productos (nombre, descripcion, precio, marca_id, tipo_id, activo)
SELECT 'Serum Hidratante Lumi', 'Serum facial hidratante de uso diario. Producto de prueba.', 59.90, @marca_lumiskin, @tipo_skincare, 1
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Serum Hidratante Lumi' AND marca_id = @marca_lumiskin);

INSERT INTO productos (nombre, descripcion, precio, marca_id, tipo_id, activo)
SELECT 'Limpiador Facial Fresh', 'Limpiador facial suave para todo tipo de piel. Producto de prueba.', 49.00, @marca_lumiskin, @tipo_skincare, 1
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Limpiador Facial Fresh' AND marca_id = @marca_lumiskin);

INSERT INTO productos (nombre, descripcion, precio, marca_id, tipo_id, activo)
SELECT 'Neceser Glow', 'Neceser compacto para maquillaje y accesorios. Producto de prueba.', 29.90, @marca_aura, @tipo_accesorios, 1
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Neceser Glow' AND marca_id = @marca_aura);

-- IDs productos
SET @p_labial = (SELECT id FROM productos WHERE nombre='Labial Velvet Mate' AND marca_id=@marca_glowlab LIMIT 1);
SET @p_rubor = (SELECT id FROM productos WHERE nombre='Rubor Soft Glow' AND marca_id=@marca_glowlab LIMIT 1);
SET @p_serum = (SELECT id FROM productos WHERE nombre='Serum Hidratante Lumi' AND marca_id=@marca_lumiskin LIMIT 1);
SET @p_limpiador = (SELECT id FROM productos WHERE nombre='Limpiador Facial Fresh' AND marca_id=@marca_lumiskin LIMIT 1);
SET @p_neceser = (SELECT id FROM productos WHERE nombre='Neceser Glow' AND marca_id=@marca_aura LIMIT 1);

-- Variantes (colores / unico; disponible = 1 o 0)
INSERT INTO variantes (producto_id, color, disponible, activo)
SELECT @p_labial, 'Rosa Nude', 1, 1 WHERE NOT EXISTS (SELECT 1 FROM variantes WHERE producto_id=@p_labial AND color='Rosa Nude');
INSERT INTO variantes (producto_id, color, disponible, activo)
SELECT @p_labial, 'Rojo Cereza', 1, 1 WHERE NOT EXISTS (SELECT 1 FROM variantes WHERE producto_id=@p_labial AND color='Rojo Cereza');
INSERT INTO variantes (producto_id, color, disponible, activo)
SELECT @p_labial, 'Malva', 0, 1 WHERE NOT EXISTS (SELECT 1 FROM variantes WHERE producto_id=@p_labial AND color='Malva');

INSERT INTO variantes (producto_id, color, disponible, activo)
SELECT @p_rubor, 'Durazno', 1, 1 WHERE NOT EXISTS (SELECT 1 FROM variantes WHERE producto_id=@p_rubor AND color='Durazno');
INSERT INTO variantes (producto_id, color, disponible, activo)
SELECT @p_rubor, 'Pink', 1, 1 WHERE NOT EXISTS (SELECT 1 FROM variantes WHERE producto_id=@p_rubor AND color='Pink');

INSERT INTO variantes (producto_id, color, disponible, activo)
SELECT @p_serum, 'Unico', 1, 1 WHERE NOT EXISTS (SELECT 1 FROM variantes WHERE producto_id=@p_serum AND color='Unico');

INSERT INTO variantes (producto_id, color, disponible, activo)
SELECT @p_limpiador, 'Unico', 1, 1 WHERE NOT EXISTS (SELECT 1 FROM variantes WHERE producto_id=@p_limpiador AND color='Unico');

INSERT INTO variantes (producto_id, color, disponible, activo)
SELECT @p_neceser, 'Rosa', 1, 1 WHERE NOT EXISTS (SELECT 1 FROM variantes WHERE producto_id=@p_neceser AND color='Rosa');
INSERT INTO variantes (producto_id, color, disponible, activo)
SELECT @p_neceser, 'Beige', 1, 1 WHERE NOT EXISTS (SELECT 1 FROM variantes WHERE producto_id=@p_neceser AND color='Beige');

-- IDs variantes
SET @v_labial_rosa = (SELECT id FROM variantes WHERE producto_id=@p_labial AND color='Rosa Nude' LIMIT 1);
SET @v_labial_rojo = (SELECT id FROM variantes WHERE producto_id=@p_labial AND color='Rojo Cereza' LIMIT 1);
SET @v_labial_malva = (SELECT id FROM variantes WHERE producto_id=@p_labial AND color='Malva' LIMIT 1);
SET @v_rubor_durazno = (SELECT id FROM variantes WHERE producto_id=@p_rubor AND color='Durazno' LIMIT 1);
SET @v_rubor_pink = (SELECT id FROM variantes WHERE producto_id=@p_rubor AND color='Pink' LIMIT 1);
SET @v_serum = (SELECT id FROM variantes WHERE producto_id=@p_serum AND color='Unico' LIMIT 1);
SET @v_limpiador = (SELECT id FROM variantes WHERE producto_id=@p_limpiador AND color='Unico' LIMIT 1);
SET @v_neceser_rosa = (SELECT id FROM variantes WHERE producto_id=@p_neceser AND color='Rosa' LIMIT 1);
SET @v_neceser_beige = (SELECT id FROM variantes WHERE producto_id=@p_neceser AND color='Beige' LIMIT 1);

-- Imagenes de prueba (URLs placeholder)
INSERT INTO imagenes (variante_id, url, orden)
SELECT @v_labial_rosa, 'https://placehold.co/1200x1200/f4d7da/8a4b57?text=Labial+Rosa+Nude', 1
WHERE NOT EXISTS (SELECT 1 FROM imagenes WHERE variante_id=@v_labial_rosa AND orden=1);
INSERT INTO imagenes (variante_id, url, orden)
SELECT @v_labial_rosa, 'https://placehold.co/1200x1200/f8e3e5/8a4b57?text=Labial+Rosa+Nude+2', 2
WHERE NOT EXISTS (SELECT 1 FROM imagenes WHERE variante_id=@v_labial_rosa AND orden=2);

INSERT INTO imagenes (variante_id, url, orden)
SELECT @v_labial_rojo, 'https://placehold.co/1200x1200/d96a7a/ffffff?text=Labial+Rojo+Cereza', 1
WHERE NOT EXISTS (SELECT 1 FROM imagenes WHERE variante_id=@v_labial_rojo AND orden=1);

INSERT INTO imagenes (variante_id, url, orden)
SELECT @v_labial_malva, 'https://placehold.co/1200x1200/c9a2b0/ffffff?text=Labial+Malva', 1
WHERE NOT EXISTS (SELECT 1 FROM imagenes WHERE variante_id=@v_labial_malva AND orden=1);

INSERT INTO imagenes (variante_id, url, orden)
SELECT @v_rubor_durazno, 'https://placehold.co/1200x1200/f2c6b3/8a4b57?text=Rubor+Durazno', 1
WHERE NOT EXISTS (SELECT 1 FROM imagenes WHERE variante_id=@v_rubor_durazno AND orden=1);
INSERT INTO imagenes (variante_id, url, orden)
SELECT @v_rubor_pink, 'https://placehold.co/1200x1200/f3b9c6/8a4b57?text=Rubor+Pink', 1
WHERE NOT EXISTS (SELECT 1 FROM imagenes WHERE variante_id=@v_rubor_pink AND orden=1);

INSERT INTO imagenes (variante_id, url, orden)
SELECT @v_serum, 'https://placehold.co/1200x1200/e6f2ee/5f8f84?text=Serum+Lumi', 1
WHERE NOT EXISTS (SELECT 1 FROM imagenes WHERE variante_id=@v_serum AND orden=1);
INSERT INTO imagenes (variante_id, url, orden)
SELECT @v_serum, 'https://placehold.co/1200x1200/ddeee8/5f8f84?text=Serum+Lumi+2', 2
WHERE NOT EXISTS (SELECT 1 FROM imagenes WHERE variante_id=@v_serum AND orden=2);

INSERT INTO imagenes (variante_id, url, orden)
SELECT @v_limpiador, 'https://placehold.co/1200x1200/eaf4f2/5f8f84?text=Limpiador+Fresh', 1
WHERE NOT EXISTS (SELECT 1 FROM imagenes WHERE variante_id=@v_limpiador AND orden=1);

INSERT INTO imagenes (variante_id, url, orden)
SELECT @v_neceser_rosa, 'https://placehold.co/1200x1200/f6dde3/8a6a5f?text=Neceser+Rosa', 1
WHERE NOT EXISTS (SELECT 1 FROM imagenes WHERE variante_id=@v_neceser_rosa AND orden=1);
INSERT INTO imagenes (variante_id, url, orden)
SELECT @v_neceser_beige, 'https://placehold.co/1200x1200/f2eadf/8a6a5f?text=Neceser+Beige', 1
WHERE NOT EXISTS (SELECT 1 FROM imagenes WHERE variante_id=@v_neceser_beige AND orden=1);

COMMIT;

-- Verificacion rapida
SELECT 'marcas' AS tabla, COUNT(*) AS total FROM marcas
UNION ALL SELECT 'tipos', COUNT(*) FROM tipos
UNION ALL SELECT 'productos', COUNT(*) FROM productos
UNION ALL SELECT 'variantes', COUNT(*) FROM variantes
UNION ALL SELECT 'imagenes', COUNT(*) FROM imagenes;

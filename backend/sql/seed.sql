-- Seed inicial GlowToGo
-- Admin por defecto (usuario: adminGlowtGo). Password se almacena como hash bcrypt.
INSERT INTO administradores (usuario, password_hash)
VALUES ('adminGlowtGo', '$2b$10$uMhSPuqvq9NRAws/ovyNbOzHuTHd.xdpTuPS6It4j5WObv8uZ2weG')
ON DUPLICATE KEY UPDATE usuario = VALUES(usuario);

INSERT INTO tipos (nombre) VALUES ('Maquillaje'), ('Skincare'), ('Accesorios')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

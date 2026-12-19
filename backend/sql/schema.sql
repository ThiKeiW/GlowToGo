-- GlowToGo schema (MySQL)
CREATE DATABASE IF NOT EXISTS glowtogo;
USE glowtogo;

CREATE TABLE IF NOT EXISTS administradores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS marcas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  texto VARCHAR(255),
  logo_url TEXT,
  imagen_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tipos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL,
  marca_id INT NOT NULL,
  tipo_id INT NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_productos_marca FOREIGN KEY (marca_id) REFERENCES marcas(id),
  CONSTRAINT fk_productos_tipo FOREIGN KEY (tipo_id) REFERENCES tipos(id),
  INDEX idx_productos_marca (marca_id),
  INDEX idx_productos_tipo (tipo_id),
  INDEX idx_productos_nombre (nombre)
);

CREATE TABLE IF NOT EXISTS variantes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  producto_id INT NOT NULL,
  color VARCHAR(80) NOT NULL,
  disponible BOOLEAN NOT NULL DEFAULT TRUE,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT fk_variantes_producto FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  INDEX idx_variantes_producto (producto_id)
);

CREATE TABLE IF NOT EXISTS imagenes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  variante_id INT NOT NULL,
  url TEXT NOT NULL,
  orden INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_imagenes_variante FOREIGN KEY (variante_id) REFERENCES variantes(id) ON DELETE CASCADE,
  INDEX idx_imagenes_variante (variante_id)
);

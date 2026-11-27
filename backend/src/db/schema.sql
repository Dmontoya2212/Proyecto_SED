-- Usuarios: comprador, vendedor o administrador
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol VARCHAR(20) NOT NULL CHECK (rol IN ('comprador', 'vendedor', 'administrador')),
  direccion VARCHAR(255),
  creado_en TIMESTAMP DEFAULT NOW()
);

-- Productos: los suben los vendedores
CREATE TABLE productos (
  id SERIAL PRIMARY KEY,
  vendedor_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  precio NUMERIC(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  categoria VARCHAR(50),
  imagen_url VARCHAR(255),
  creado_en TIMESTAMP DEFAULT NOW()
);

-- Facturas: cabecera de la compra
CREATE TABLE facturas (
  id SERIAL PRIMARY KEY,
  comprador_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
  fecha TIMESTAMP DEFAULT NOW(),
  total NUMERIC(10,2) NOT NULL
);

-- Items de factura: cada línea de la compra
CREATE TABLE factura_items (
  id SERIAL PRIMARY KEY,
  factura_id INT REFERENCES facturas(id) ON DELETE CASCADE,
  producto_id INT REFERENCES productos(id),
  cantidad INT NOT NULL,
  precio_unitario NUMERIC(10,2) NOT NULL
);

-- Un admin de prueba para empezar (contraseña: admin123, en el próximo paso la hasheamos)
INSERT INTO usuarios (nombre, email, password_hash, rol)
VALUES ('Admin Retro', 'admin@retromarket.com', 'PENDIENTE', 'administrador');
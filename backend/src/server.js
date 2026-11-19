const express = require('express');
const path = require('path');
const session = require('express-session');
const authRoutes = require('./routes/authRoutes');
const productosRoutes = require('./routes/productosRoutes');
const facturasRoutes = require('./routes/facturasRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'retromarket-secret-dev',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 2 },
}));

app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/auth', authRoutes);
app.use('/productos', productosRoutes);
app.use('/facturas', facturasRoutes);
app.use('/admin', adminRoutes);

// Manejador 404: cualquier ruta no encontrada responde JSON genérico (evita el
// "Cannot GET ..." por defecto de Express y no revela detalles del framework)
app.use((req, res) => {
  res.status(404).json({ error: 'Recurso no encontrado' });
});

// Manejador central de errores: respuesta JSON genérica, sin exponer el stack trace
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const mensaje = status < 500 ? err.message : 'Error interno del servidor';
  res.status(status).json({ error: mensaje });
});

app.listen(3000, () => console.log('Escuchando en http://localhost:3000'));
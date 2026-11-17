const express = require('express');
const path = require('path');
const session = require('express-session');
const pool = require('./db/pool');
const authRoutes = require('./routes/authRoutes');
const productosRoutes = require('./routes/productosRoutes');
const facturasRoutes = require('./routes/facturasRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: 'retromarket-secret-dev',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 2 },
}));

app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/', (req, res) => res.send('RetroMarket backend funcionando'));

app.get('/db-check', async (req, res) => {
  try {
    const result = await pool.query('SELECT COUNT(*) FROM usuarios');
    res.send(`Conexión OK. Usuarios en BD: ${result.rows[0].count}`);
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

app.use('/auth', authRoutes);
app.use('/productos', productosRoutes);
app.use('/api/productos', productosRoutes);
app.use('/facturas', facturasRoutes);
app.use('/admin', adminRoutes);
app.use('/api/admin', adminRoutes);

app.listen(3000, () => console.log('Escuchando en http://localhost:3000'));
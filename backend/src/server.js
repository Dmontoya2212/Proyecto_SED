const express = require('express');
const session = require('express-session');
const pool = require('./db/pool');
const authRoutes = require('./routes/authRoutes');



const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: 'retromarket-secret-dev',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 2 }, // 2 horas
}));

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
app.use('/api/productos', catalogoRoutes);                       // <- NUEVO
app.use(express.static(path.join(__dirname, '../../frontend'))); // <- NUEVO

app.listen(3000, () => console.log('Escuchando en http://localhost:3000'));
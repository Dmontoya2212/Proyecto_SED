const express = require('express');
const pool = require('./db/pool');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.send('RetroMarket backend funcionando');
});

// Prueba de conexión a la BD
app.get('/db-check', async (req, res) => {
  try {
    const result = await pool.query('SELECT COUNT(*) FROM usuarios');
    res.send(`Conexión OK. Usuarios en BD: ${result.rows[0].count}`);
  } catch (err) {
    res.status(500).send('Error conectando a la BD: ' + err.message);
  }
});

app.listen(3000, () => {
  console.log('Escuchando en http://localhost:3000');
});
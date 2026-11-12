const pool = require('../db/pool');

async function crear({ nombre, email, passwordHash, rol, direccion }) {
  const result = await pool.query(
    `INSERT INTO usuarios (nombre, email, password_hash, rol, direccion)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, nombre, email, rol, direccion`,
    [nombre, email, passwordHash, rol, direccion]
  );
  return result.rows[0];
}

async function buscarPorEmail(email) {
  const result = await pool.query(
    'SELECT * FROM usuarios WHERE email = $1',
    [email]
  );
  return result.rows[0];
}

async function buscarPorId(id) {
  const result = await pool.query(
    'SELECT id, nombre, email, rol, direccion FROM usuarios WHERE id = $1',
    [id]
  );
  return result.rows[0];
}

module.exports = { crear, buscarPorEmail, buscarPorId };
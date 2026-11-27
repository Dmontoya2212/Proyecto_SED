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
    'SELECT id, nombre, email, rol, direccion, creado_en FROM usuarios WHERE id = $1',
    [id]
  );
  return result.rows[0];
}

async function listar() {
  const result = await pool.query(
    `SELECT id, nombre, email, rol, direccion, creado_en 
     FROM usuarios 
     ORDER BY id ASC`
  );
  return result.rows;
}

async function actualizarRol(id, nuevoRol) {
  const result = await pool.query(
    `UPDATE usuarios 
     SET rol = $1 
     WHERE id = $2 
     RETURNING id, nombre, email, rol, direccion, creado_en`,
    [nuevoRol, id]
  );
  return result.rows[0];
}

async function actualizar(id, { nombre, email, direccion, rol, passwordHash }) {
  if (passwordHash) {
    const result = await pool.query(
      `UPDATE usuarios 
       SET nombre = $1, email = $2, direccion = $3, rol = COALESCE($4, rol), password_hash = $5
       WHERE id = $6 
       RETURNING id, nombre, email, rol, direccion, creado_en`,
      [nombre, email, direccion, rol || null, passwordHash, id]
    );
    return result.rows[0];
  }

  const result = await pool.query(
    `UPDATE usuarios 
     SET nombre = $1, email = $2, direccion = $3, rol = COALESCE($4, rol)
     WHERE id = $5 
     RETURNING id, nombre, email, rol, direccion, creado_en`,
    [nombre, email, direccion, rol || null, id]
  );
  return result.rows[0];
}

async function eliminar(id) {
  const result = await pool.query(
    'DELETE FROM usuarios WHERE id = $1 RETURNING id',
    [id]
  );
  return result.rowCount > 0;
}

module.exports = {
  crear,
  buscarPorEmail,
  buscarPorId,
  listar,
  actualizarRol,
  actualizar,
  eliminar,
};
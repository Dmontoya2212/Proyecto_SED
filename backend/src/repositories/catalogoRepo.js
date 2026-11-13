const pool = require('../db/pool');

async function listar({ busqueda, categoria } = {}) {
  const condiciones = [];
  const valores = [];

  if (busqueda) {
    valores.push(`%${busqueda}%`);
    condiciones.push(`nombre ILIKE $${valores.length}`);
  }
  if (categoria) {
    valores.push(categoria);
    condiciones.push(`LOWER(categoria) = LOWER($${valores.length})`);
  }

  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const { rows } = await pool.query(
    `SELECT id, nombre, precio, stock, categoria, imagen_url
       FROM productos
       ${where}
      ORDER BY creado_en DESC`,
    valores
  );
  return rows;
}

async function obtenerPorId(id) {
  const { rows } = await pool.query(
    `SELECT id, nombre, descripcion, precio, stock, categoria, imagen_url
       FROM productos
      WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
}

module.exports = { listar, obtenerPorId };
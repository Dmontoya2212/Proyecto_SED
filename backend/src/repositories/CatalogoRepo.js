const pool = require('../db/pool');

async function listar({ busqueda } = {}) {
  const condiciones = ['stock > 0'];
  const valores = [];

  if (busqueda) {
    valores.push(`%${busqueda}%`);
    condiciones.push(`nombre ILIKE $${valores.length}`);
  }

  const { rows } = await pool.query(
    `SELECT id, nombre, precio, categoria, imagen_url
       FROM productos
      WHERE ${condiciones.join(' AND ')}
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
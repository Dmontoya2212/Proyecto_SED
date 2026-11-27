const pool = require('../db/pool');

async function listar({ categoria, q } = {}) {
  const condiciones = [];
  const valores = [];
  if (categoria && categoria !== 'Todos') {
    valores.push(categoria);
    condiciones.push(`categoria = $${valores.length}`);
  }
  if (q) {
    valores.push(`%${q}%`);
    condiciones.push(`nombre ILIKE $${valores.length}`);
  }
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  const result = await pool.query(
    `SELECT * FROM productos ${where} ORDER BY creado_en DESC`,
    valores
  );
  return result.rows;
}

async function buscarPorId(id) {
  const result = await pool.query('SELECT * FROM productos WHERE id = $1', [id]);
  return result.rows[0];
}

async function buscarPorIdYVendedor(id, vendedorId) {
  const result = await pool.query(
    'SELECT * FROM productos WHERE id = $1 AND vendedor_id = $2',
    [id, vendedorId]
  );
  return result.rows[0];
}

async function listarPorVendedor(vendedorId) {
  const result = await pool.query(
    'SELECT * FROM productos WHERE vendedor_id = $1 ORDER BY creado_en DESC',
    [vendedorId]
  );
  return result.rows;
}

async function listarParaAdmin() {
  const result = await pool.query(
    `SELECT p.*, u.nombre AS vendedor_nombre, u.email AS vendedor_email
     FROM productos p
     LEFT JOIN usuarios u ON p.vendedor_id = u.id
     ORDER BY p.creado_en DESC`
  );
  return result.rows;
}

async function crear(p) {
  const result = await pool.query(
    `INSERT INTO productos (vendedor_id, nombre, descripcion, precio, stock, categoria, imagen_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [p.vendedorId, p.nombre, p.descripcion, p.precio, p.stock, p.categoria, p.imagenUrl]
  );
  return result.rows[0];
}

async function actualizar(id, p) {
  const result = await pool.query(
    `UPDATE productos SET nombre=$1, descripcion=$2, precio=$3, stock=$4, categoria=$5, imagen_url=$6
     WHERE id=$7 RETURNING *`,
    [p.nombre, p.descripcion, p.precio, p.stock, p.categoria, p.imagenUrl, id]
  );
  return result.rows[0];
}

async function actualizarDeVendedor(id, vendedorId, p) {
  const result = await pool.query(
    `UPDATE productos SET nombre=$1, descripcion=$2, precio=$3, stock=$4, categoria=$5, imagen_url=$6
     WHERE id=$7 AND vendedor_id=$8 RETURNING *`,
    [p.nombre, p.descripcion, p.precio, p.stock, p.categoria, p.imagenUrl, id, vendedorId]
  );
  return result.rows[0];
}

async function eliminar(id) {
  await pool.query('DELETE FROM productos WHERE id = $1', [id]);
}

async function eliminarDeVendedor(id, vendedorId) {
  const result = await pool.query(
    'DELETE FROM productos WHERE id = $1 AND vendedor_id = $2 RETURNING id',
    [id, vendedorId]
  );
  return result.rowCount > 0;
}

module.exports = {
  listar,
  listarParaAdmin,
  buscarPorId,
  buscarPorIdYVendedor,
  listarPorVendedor,
  crear,
  actualizar,
  actualizarDeVendedor,
  eliminar,
  eliminarDeVendedor,
};
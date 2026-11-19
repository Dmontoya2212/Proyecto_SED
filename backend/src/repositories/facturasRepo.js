const pool = require('../db/pool');

async function crear(compradorId, items) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const total = items.reduce((s, it) => s + it.precio_unitario * it.cantidad, 0);
    const fac = await client.query(
      'INSERT INTO facturas (comprador_id, total) VALUES ($1,$2) RETURNING *',
      [compradorId, total]
    );
    const facturaId = fac.rows[0].id;
    for (const it of items) {
      // Descuento atómico de stock: solo baja si hay suficiente. Si no, 0 filas
      // afectadas -> lanzamos y el catch hace ROLLBACK de toda la factura.
      const upd = await client.query(
        'UPDATE productos SET stock = stock - $1 WHERE id = $2 AND stock >= $1 RETURNING stock',
        [it.cantidad, it.producto_id]
      );
      if (upd.rowCount === 0) {
        const error = new Error(`Stock insuficiente para el producto ${it.producto_id}`);
        error.status = 400;
        throw error;
      }
      await client.query(
        `INSERT INTO factura_items (factura_id, producto_id, cantidad, precio_unitario)
         VALUES ($1,$2,$3,$4)`,
        [facturaId, it.producto_id, it.cantidad, it.precio_unitario]
      );
    }
    await client.query('COMMIT');
    return fac.rows[0];
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

async function buscarPorId(id) {
  const factura = await pool.query(
    `SELECT f.*, u.nombre, u.email, u.direccion
     FROM facturas f JOIN usuarios u ON u.id = f.comprador_id
     WHERE f.id = $1`,
    [id]
  );
  if (!factura.rows[0]) return null;
  const items = await pool.query(
    `SELECT fi.*, p.nombre AS producto_nombre
     FROM factura_items fi JOIN productos p ON p.id = fi.producto_id
     WHERE fi.factura_id = $1`,
    [id]
  );
  return { ...factura.rows[0], items: items.rows };
}

async function listarPorComprador(compradorId) {
  const result = await pool.query(
    'SELECT * FROM facturas WHERE comprador_id = $1 ORDER BY fecha DESC',
    [compradorId]
  );
  return result.rows;
}

module.exports = { crear, buscarPorId, listarPorComprador };
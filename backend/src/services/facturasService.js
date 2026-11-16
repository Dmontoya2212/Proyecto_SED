const facturasRepo = require('../repositories/facturasRepo');
const productosRepo = require('../repositories/productosRepo');

async function crearDesdeCarrito(compradorId, carrito) {
  if (!carrito || !carrito.length) throw new Error('El carrito está vacío');
  // El precio lo tomamos de la BD, no del cliente (eso sí lo hacemos bien)
  const items = [];
  for (const linea of carrito) {
    const prod = await productosRepo.buscarPorId(linea.producto_id);
    if (!prod) throw new Error(`Producto ${linea.producto_id} no existe`);
    items.push({ producto_id: prod.id, cantidad: linea.cantidad, precio_unitario: prod.precio });
  }
  return facturasRepo.crear(compradorId, items);
}

// === VULNERABILIDAD DELIBERADA (IDOR) ===
// No valida que la factura pertenezca al usuario en sesión.
// La versión segura compararía factura.comprador_id con el id de la sesión.
async function obtener(id) {
  const factura = await facturasRepo.buscarPorId(id);
  if (!factura) throw new Error('Factura no encontrada');
  return factura;
}

async function listarMias(compradorId) {
  return facturasRepo.listarPorComprador(compradorId);
}

module.exports = { crearDesdeCarrito, obtener, listarMias };
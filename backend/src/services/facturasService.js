const facturasRepo = require('../repositories/facturasRepo');
const productosRepo = require('../repositories/productosRepo');

async function crearDesdeCarrito(compradorId, carrito) {
  if (!Array.isArray(carrito) || !carrito.length) throw new Error('El carrito está vacío');
  // El precio lo tomamos de la BD, no del cliente (eso sí lo hacemos bien)
  const items = [];
  for (const linea of carrito) {
    const productoId = Number(linea && linea.producto_id);
    const cantidad = Number(linea && linea.cantidad);
    if (!Number.isInteger(productoId) || productoId <= 0) {
      throw new Error('Producto inválido en el carrito');
    }
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new Error('La cantidad debe ser un número entero mayor a cero');
    }
    const prod = await productosRepo.buscarPorId(productoId);
    if (!prod) throw new Error(`Producto ${productoId} no existe`);
    if (prod.stock < cantidad) {
      throw new Error(`Stock insuficiente para "${prod.nombre}" (disponible: ${prod.stock})`);
    }
    items.push({ producto_id: prod.id, cantidad, precio_unitario: prod.precio });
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
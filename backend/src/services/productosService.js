const productosRepo = require('../repositories/productosRepo');

async function listar(filtros) {
  return productosRepo.listar(filtros);
}

async function obtener(id) {
  const producto = await productosRepo.buscarPorId(id);
  if (!producto) throw new Error('Producto no encontrado');
  return producto;
}

async function crear(datos) {
  if (!datos.nombre || datos.precio == null) throw new Error('Nombre y precio son obligatorios');
  if (datos.precio < 0 || datos.stock < 0) throw new Error('Precio y stock no pueden ser negativos');
  return productosRepo.crear(datos);
}

async function actualizar(id, datos) {
  await obtener(id);
  return productosRepo.actualizar(id, datos);
}

async function eliminar(id) {
  await obtener(id);
  return productosRepo.eliminar(id);
}

async function listarDeVendedor(vendedorId) {
  return productosRepo.listarPorVendedor(vendedorId);
}

module.exports = { listar, obtener, crear, actualizar, eliminar, listarDeVendedor };
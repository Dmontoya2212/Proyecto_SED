const catalogoRepo = require('../repositories/catalogoRepo');

function listarProductos(busqueda) {
  return catalogoRepo.listar({ busqueda: busqueda ? String(busqueda).trim() : '' });
}

async function obtenerProducto(idTexto) {
  const id = Number.parseInt(idTexto, 10);
  if (!Number.isInteger(id) || id <= 0) return null;
  return catalogoRepo.obtenerPorId(id);
}

module.exports = { listarProductos, obtenerProducto };
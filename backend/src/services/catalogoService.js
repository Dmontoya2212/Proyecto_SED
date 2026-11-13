const catalogoRepo = require('../repositories/catalogoRepo');

function listarProductos({ busqueda, categoria } = {}) {
  return catalogoRepo.listar({
    busqueda: busqueda ? String(busqueda).trim() : '',
    categoria: categoria ? String(categoria).trim() : '',
  });
}

async function obtenerProducto(idTexto) {
  const id = Number.parseInt(idTexto, 10);
  if (!Number.isInteger(id) || id <= 0) return null;
  return catalogoRepo.obtenerPorId(id);
}

module.exports = { listarProductos, obtenerProducto };
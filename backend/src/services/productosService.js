const productosRepo = require('../repositories/productosRepo');

function validarDatosProducto(datos) {
  if (!datos.nombre || typeof datos.nombre !== 'string' || !datos.nombre.trim()) {
    const error = new Error('El nombre del producto es obligatorio');
    error.status = 400;
    throw error;
  }
  if (datos.nombre.trim().length < 3) {
    const error = new Error('El nombre del producto debe tener al menos 3 caracteres');
    error.status = 400;
    throw error;
  }
  if (datos.precio == null || isNaN(Number(datos.precio)) || Number(datos.precio) <= 0) {
    const error = new Error('El precio debe ser un número mayor a cero');
    error.status = 400;
    throw error;
  }
  const stockNum = Number(datos.stock);
  if (datos.stock == null || isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
    const error = new Error('El stock debe ser un número entero mayor o igual a 0');
    error.status = 400;
    throw error;
  }
}

async function listar(filtros) {
  return productosRepo.listar(filtros);
}

async function obtener(id) {
  const producto = await productosRepo.buscarPorId(id);
  if (!producto) {
    const error = new Error('Producto no encontrado');
    error.status = 404;
    throw error;
  }
  return producto;
}

async function obtenerParaVendedor(id, usuario) {
  const producto = await productosRepo.buscarPorId(id);
  if (!producto) {
    const error = new Error('Producto no encontrado');
    error.status = 404;
    throw error;
  }
  if (usuario && usuario.rol !== 'administrador' && producto.vendedor_id !== usuario.id) {
    const error = new Error('No tienes permiso para acceder a este producto');
    error.status = 403;
    throw error;
  }
  return producto;
}

async function crear(datos, usuario) {
  validarDatosProducto(datos);

  const vendedorId = usuario ? usuario.id : datos.vendedorId;
  if (!vendedorId) {
    const error = new Error('Vendedor no identificado');
    error.status = 400;
    throw error;
  }

  return productosRepo.crear({
    vendedorId,
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion ? datos.descripcion.trim() : null,
    precio: Number(datos.precio),
    stock: Number(datos.stock),
    categoria: datos.categoria ? datos.categoria.trim() : null,
    imagenUrl: datos.imagenUrl || datos.imagen_url || null,
  });
}

async function actualizar(id, datos, usuario) {
  validarDatosProducto(datos);

  const productoActual = await productosRepo.buscarPorId(id);
  if (!productoActual) {
    const error = new Error('Producto no encontrado');
    error.status = 404;
    throw error;
  }

  if (usuario && usuario.rol !== 'administrador' && productoActual.vendedor_id !== usuario.id) {
    const error = new Error('No tienes permiso para modificar este producto');
    error.status = 403;
    throw error;
  }

  const datosLimpios = {
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion ? datos.descripcion.trim() : null,
    precio: Number(datos.precio),
    stock: Number(datos.stock),
    categoria: datos.categoria ? datos.categoria.trim() : null,
    imagenUrl: datos.imagenUrl || datos.imagen_url || null,
  };

  if (usuario && usuario.rol !== 'administrador') {
    return productosRepo.actualizarDeVendedor(id, usuario.id, datosLimpios);
  }

  return productosRepo.actualizar(id, datosLimpios);
}

async function eliminar(id, usuario) {
  const productoActual = await productosRepo.buscarPorId(id);
  if (!productoActual) {
    const error = new Error('Producto no encontrado');
    error.status = 404;
    throw error;
  }

  if (usuario && usuario.rol !== 'administrador' && productoActual.vendedor_id !== usuario.id) {
    const error = new Error('No tienes permiso para eliminar este producto');
    error.status = 403;
    throw error;
  }

  if (usuario && usuario.rol !== 'administrador') {
    return productosRepo.eliminarDeVendedor(id, usuario.id);
  }

  return productosRepo.eliminar(id);
}

async function listarDeVendedor(vendedorId) {
  return productosRepo.listarPorVendedor(vendedorId);
}

module.exports = {
  listar,
  obtener,
  obtenerParaVendedor,
  crear,
  actualizar,
  eliminar,
  listarDeVendedor,
};

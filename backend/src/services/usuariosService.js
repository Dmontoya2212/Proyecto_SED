const usuariosRepo = require('../repositories/usuariosRepo');

const ROLES_PERMITIDOS = ['comprador', 'vendedor', 'administrador'];

async function listar() {
  return usuariosRepo.listar();
}

async function obtener(id) {
  const usuario = await usuariosRepo.buscarPorId(id);
  if (!usuario) {
    const error = new Error('Usuario no encontrado');
    error.status = 404;
    throw error;
  }
  return usuario;
}

async function cambiarRol(id, nuevoRol, adminActual) {
  if (!nuevoRol || !ROLES_PERMITIDOS.includes(nuevoRol)) {
    const error = new Error(`Rol inválido. Los roles permitidos son: ${ROLES_PERMITIDOS.join(', ')}`);
    error.status = 400;
    throw error;
  }

  const usuario = await usuariosRepo.buscarPorId(id);
  if (!usuario) {
    const error = new Error('Usuario no encontrado');
    error.status = 404;
    throw error;
  }

  // Protección de Privilegio: Un administrador no puede auto-degradarse
  if (adminActual && Number(adminActual.id) === Number(id)) {
    const error = new Error('Por seguridad, no puedes modificar tu propio rol de administrador');
    error.status = 403;
    throw error;
  }

  return usuariosRepo.actualizarRol(id, nuevoRol);
}

async function eliminar(id, adminActual) {
  const usuario = await usuariosRepo.buscarPorId(id);
  if (!usuario) {
    const error = new Error('Usuario no encontrado');
    error.status = 404;
    throw error;
  }

  // Protección de Cuenta: Un administrador no puede auto-eliminarse
  if (adminActual && Number(adminActual.id) === Number(id)) {
    const error = new Error('Por seguridad, no puedes eliminar tu propia cuenta en sesión');
    error.status = 403;
    throw error;
  }

  return usuariosRepo.eliminar(id);
}

module.exports = {
  listar,
  obtener,
  cambiarRol,
  eliminar,
  ROLES_PERMITIDOS,
};

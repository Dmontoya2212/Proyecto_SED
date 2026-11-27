const bcrypt = require('bcrypt');
const usuariosRepo = require('../repositories/usuariosRepo');

const ROLES_PERMITIDOS = ['comprador', 'vendedor', 'administrador'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

async function crear({ nombre, email, password, rol, direccion }) {
  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    const error = new Error('El nombre es obligatorio');
    error.status = 400;
    throw error;
  }
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    const error = new Error('El correo electrónico no tiene un formato válido');
    error.status = 400;
    throw error;
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    const error = new Error('La contraseña debe tener al menos 6 caracteres');
    error.status = 400;
    throw error;
  }
  if (!rol || !ROLES_PERMITIDOS.includes(rol)) {
    const error = new Error(`Rol inválido. Los roles permitidos son: ${ROLES_PERMITIDOS.join(', ')}`);
    error.status = 400;
    throw error;
  }

  const nombreLimpio = nombre.trim();
  const emailLimpio = email.trim().toLowerCase();

  const existente = await usuariosRepo.buscarPorEmail(emailLimpio);
  if (existente) {
    const error = new Error('El correo electrónico ya está registrado en el sistema');
    error.status = 400;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  return usuariosRepo.crear({
    nombre: nombreLimpio,
    email: emailLimpio,
    passwordHash,
    rol,
    direccion: direccion && typeof direccion === 'string' ? direccion.trim() : null,
  });
}

async function actualizar(id, { nombre, email, direccion, rol, password }, adminActual) {
  const usuario = await usuariosRepo.buscarPorId(id);
  if (!usuario) {
    const error = new Error('Usuario no encontrado');
    error.status = 404;
    throw error;
  }

  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    const error = new Error('El nombre es obligatorio');
    error.status = 400;
    throw error;
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    const error = new Error('El correo electrónico no tiene un formato válido');
    error.status = 400;
    throw error;
  }

  const nombreLimpio = nombre.trim();
  const emailLimpio = email.trim().toLowerCase();

  // Si cambió el correo, verificar que no pertenezca a otra cuenta
  if (emailLimpio !== usuario.email.toLowerCase()) {
    const existente = await usuariosRepo.buscarPorEmail(emailLimpio);
    if (existente && Number(existente.id) !== Number(id)) {
      const error = new Error('El correo electrónico ya pertenece a otra cuenta');
      error.status = 400;
      throw error;
    }
  }

  // Validación de Rol
  let rolFinal = usuario.rol;
  if (rol) {
    if (!ROLES_PERMITIDOS.includes(rol)) {
      const error = new Error(`Rol inválido. Los roles permitidos son: ${ROLES_PERMITIDOS.join(', ')}`);
      error.status = 400;
      throw error;
    }
    // Protección de Privilegio: Un administrador no puede auto-degradarse
    if (adminActual && Number(adminActual.id) === Number(id) && rol !== 'administrador') {
      const error = new Error('Por seguridad, no puedes modificar tu propio rol de administrador');
      error.status = 403;
      throw error;
    }
    rolFinal = rol;
  }

  // Validación y hashing condicional de contraseña
  let passwordHash = null;
  if (password !== undefined && password !== null && password !== '') {
    if (typeof password !== 'string' || password.length < 6) {
      const error = new Error('La contraseña debe tener al menos 6 caracteres');
      error.status = 400;
      throw error;
    }
    passwordHash = await bcrypt.hash(password, 10);
  }

  const direccionFinal = direccion && typeof direccion === 'string' ? direccion.trim() : (direccion === '' ? null : usuario.direccion);

  return usuariosRepo.actualizar(id, {
    nombre: nombreLimpio,
    email: emailLimpio,
    direccion: direccionFinal,
    rol: rolFinal,
    passwordHash,
  });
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
  crear,
  actualizar,
  cambiarRol,
  eliminar,
  ROLES_PERMITIDOS,
};

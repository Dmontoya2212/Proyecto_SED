const bcrypt = require('bcrypt');
const usuariosRepo = require('../repositories/usuariosRepo');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function registrar({ nombre, email, password, rol, direccion }) {
  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    throw new Error('El nombre es obligatorio');
  }
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    throw new Error('El email no es válido');
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    throw new Error('La contraseña debe tener al menos 6 caracteres');
  }
  if (rol !== 'comprador' && rol !== 'vendedor') {
    throw new Error('Rol inválido');
  }

  const nombreLimpio = nombre.trim();
  const emailLimpio = email.trim();

  const existente = await usuariosRepo.buscarPorEmail(emailLimpio);
  if (existente) throw new Error('El email ya está registrado');

  const passwordHash = await bcrypt.hash(password, 10);
  return await usuariosRepo.crear({
    nombre: nombreLimpio,
    email: emailLimpio,
    passwordHash,
    rol,
    direccion: direccion && typeof direccion === 'string' ? direccion.trim() : direccion,
  });
}

async function login({ email, password }) {
  const usuario = await usuariosRepo.buscarPorEmail(email);
  if (!usuario) throw new Error('Credenciales inválidas');

  const ok = await bcrypt.compare(password, usuario.password_hash);
  if (!ok) throw new Error('Credenciales inválidas');

  return {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
    direccion: usuario.direccion,
  };
}

module.exports = { registrar, login };
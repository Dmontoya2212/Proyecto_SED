const bcrypt = require('bcrypt');
const usuariosRepo = require('../repositories/usuariosRepo');

async function registrar({ nombre, email, password, rol, direccion }) {
 
  if (rol !== 'comprador' && rol !== 'vendedor') {
    throw new Error('Rol inválido');
  }
  const existente = await usuariosRepo.buscarPorEmail(email);
  if (existente) throw new Error('El email ya está registrado');

  const passwordHash = await bcrypt.hash(password, 10);
  return await usuariosRepo.crear({ nombre, email, passwordHash, rol, direccion });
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
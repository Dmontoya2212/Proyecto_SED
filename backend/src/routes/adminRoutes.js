const express = require('express');
const pool = require('../db/pool');
const productosService = require('../services/productosService');
const usuariosService = require('../services/usuariosService');
const { requiereRol } = require('../middleware/auth');
const { subirImagen } = require('../middleware/upload');
const { validarIdParam } = require('../middleware/validarId');

const router = express.Router();

// Valida que cualquier :id de este router sea un entero válido antes de consultar
router.param('id', validarIdParam);

// Protección RBAC estricta a nivel de enrutador: SOLO administradores
router.use(requiereRol('administrador'));

// Listar TODOS los productos del catálogo con información del vendedor
router.get('/productos', async (req, res) => {
  try {
    const productos = await productosService.listarParaAdmin();
    res.json(productos);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Error al obtener productos' });
  }
});

// Obtener detalle de un producto específico para edición
router.get('/productos/:id', async (req, res) => {
  try {
    const producto = await productosService.obtener(req.params.id);
    res.json(producto);
  } catch (err) {
    res.status(err.status || 404).json({ error: err.message });
  }
});

// Crear un producto nuevo desde el panel de admin (con soporte de imagen)
router.post('/productos', subirImagen('imagen'), async (req, res) => {
  try {
    const imagen_url = req.file ? `/uploads/${req.file.filename}` : req.body.imagen_url;
    const datos = {
      ...req.body,
      imagen_url,
    };
    const nuevoProducto = await productosService.crear(datos, req.session.usuario);
    res.status(201).json(nuevoProducto);
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

// Modificar cualquier producto existente (con soporte de reemplazo de imagen)
router.put('/productos/:id', subirImagen('imagen'), async (req, res) => {
  try {
    const datos = { ...req.body };
    if (req.file) {
      datos.imagen_url = `/uploads/${req.file.filename}`;
    }
    const productoActualizado = await productosService.actualizar(
      req.params.id,
      datos,
      req.session.usuario
    );
    res.json(productoActualizado);
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

// Eliminar cualquier producto de la plataforma
router.delete('/productos/:id', async (req, res) => {
  try {
    await productosService.eliminar(req.params.id, req.session.usuario);
    res.json({ mensaje: 'Producto eliminado correctamente por el administrador' });
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

// Endpoint auxiliar para poblar el selector de vendedores en el formulario
router.get('/vendedores', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, nombre, email, rol 
       FROM usuarios 
       WHERE rol IN ('vendedor', 'administrador') 
       ORDER BY nombre ASC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al listar vendedores' });
  }
});

// ==========================================
// RUTAS DE GESTIÓN DE USUARIOS (CRUD ADMIN)
// ==========================================

// Listar todos los usuarios registrados en el sistema
router.get('/usuarios', async (req, res) => {
  try {
    const usuarios = await usuariosService.listar();
    res.json(usuarios);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Error al obtener usuarios' });
  }
});

// Obtener detalle de un usuario específico
router.get('/usuarios/:id', async (req, res) => {
  try {
    const usuario = await usuariosService.obtener(req.params.id);
    res.json(usuario);
  } catch (err) {
    res.status(err.status || 404).json({ error: err.message });
  }
});

// Crear un usuario nuevo desde el panel de admin
router.post('/usuarios', async (req, res) => {
  try {
    const nuevoUsuario = await usuariosService.crear(req.body);
    res.status(201).json(nuevoUsuario);
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

// Actualizar un usuario existente (nombre, email, dirección, rol, contraseña opcional)
router.put('/usuarios/:id', async (req, res) => {
  try {
    const usuarioActualizado = await usuariosService.actualizar(
      req.params.id,
      req.body,
      req.session.usuario
    );
    res.json(usuarioActualizado);
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

// Cambiar rol de un usuario (comprador, vendedor, administrador)
router.put('/usuarios/:id/rol', async (req, res) => {
  try {
    const usuarioActualizado = await usuariosService.cambiarRol(
      req.params.id,
      req.body.rol,
      req.session.usuario
    );
    res.json(usuarioActualizado);
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

// Eliminar un usuario del sistema (con prevención de auto-eliminación)
router.delete('/usuarios/:id', async (req, res) => {
  try {
    await usuariosService.eliminar(req.params.id, req.session.usuario);
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

module.exports = router;

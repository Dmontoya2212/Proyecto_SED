const express = require('express');
const productosService = require('../services/productosService');
const { requiereRol } = require('../middleware/auth');

const router = express.Router();

// Público: catálogo con filtros opcionales ?categoria= y ?q=
router.get('/', async (req, res) => {
  try {
    const productos = await productosService.listar({
      categoria: req.query.categoria,
      q: req.query.q,
    });
    res.json(productos);
  } catch (err) {
    res.status(500).json({ error: 'Error al listar productos' });
  }
});

// Vendedor/Admin: listar mis productos
// IMPORTANTE: Definida antes de /:id para evitar que Express interprete 'mis-productos' como un parámetro :id
router.get('/mis-productos', requiereRol('vendedor', 'administrador'), async (req, res) => {
  try {
    const productos = await productosService.listarDeVendedor(req.session.usuario.id);
    res.json(productos);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Vendedor/Admin: obtener un producto propio para el formulario de edición
router.get('/mis-productos/:id', requiereRol('vendedor', 'administrador'), async (req, res) => {
  try {
    const producto = await productosService.obtenerParaVendedor(req.params.id, req.session.usuario);
    res.json(producto);
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

// Público: detalle de un producto
router.get('/:id', async (req, res) => {
  try {
    const producto = await productosService.obtener(req.params.id);
    res.json(producto);
  } catch (err) {
    res.status(err.status || 404).json({ error: err.message });
  }
});

// Vendedor/Admin: crear producto
router.post('/', requiereRol('vendedor', 'administrador'), async (req, res) => {
  try {
    const nuevoProducto = await productosService.crear(req.body, req.session.usuario);
    res.status(201).json(nuevoProducto);
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

// Vendedor/Admin: editar producto (protección IDOR: valida pertenencia)
router.put('/:id', requiereRol('vendedor', 'administrador'), async (req, res) => {
  try {
    const productoActualizado = await productosService.actualizar(
      req.params.id,
      req.body,
      req.session.usuario
    );
    res.json(productoActualizado);
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

// Vendedor/Admin: eliminar producto
router.delete('/:id', requiereRol('vendedor', 'administrador'), async (req, res) => {
  try {
    await productosService.eliminar(req.params.id, req.session.usuario);
    res.json({ mensaje: 'Producto eliminado correctamente' });
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

module.exports = router;

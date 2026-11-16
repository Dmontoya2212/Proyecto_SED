const express = require('express');
const productosService = require('../services/productosService');
const { requiereRol } = require('../middleware/auth');

const router = express.Router();

// Público: catálogo con filtros opcionales ?categoria= y ?q=
router.get('/', async (req, res) => {
  const productos = await productosService.listar({ categoria: req.query.categoria, q: req.query.q });
  res.json(productos);
});

// Público: detalle de un producto
router.get('/:id', async (req, res) => {
  try {
    res.json(await productosService.obtener(req.params.id));
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// Vendedor/admin: crear
router.post('/', requiereRol('vendedor', 'administrador'), async (req, res) => {
  try {
    const datos = { ...req.body, vendedorId: req.session.usuario.id };
    res.status(201).json(await productosService.crear(datos));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Vendedor/admin: editar
router.put('/:id', requiereRol('vendedor', 'administrador'), async (req, res) => {
  try {
    res.json(await productosService.actualizar(req.params.id, req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Vendedor/admin: eliminar
router.delete('/:id', requiereRol('vendedor', 'administrador'), async (req, res) => {
  try {
    await productosService.eliminar(req.params.id);
    res.json({ mensaje: 'Producto eliminado' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
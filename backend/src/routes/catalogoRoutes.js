const express = require('express');
const catalogoService = require('../services/catalogoService');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const productos = await catalogoService.listarProductos({
      busqueda: req.query.busqueda,
      categoria: req.query.categoria,
    });
    res.json(productos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo obtener el catálogo' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const producto = await catalogoService.obtenerProducto(req.params.id);
    if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(producto);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo obtener el producto' });
  }
});

module.exports = router;
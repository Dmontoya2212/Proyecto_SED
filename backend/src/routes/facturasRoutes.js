const express = require('express');
const facturasService = require('../services/facturasService');
const { requiereLogin, requiereRol } = require('../middleware/auth');
const { validarIdParam } = require('../middleware/validarId');

const router = express.Router();

// Valida que cualquier :id de este router sea un entero válido antes de consultar
router.param('id', validarIdParam);

// Comprador: genera una factura desde su carrito
router.post('/', requiereRol('comprador'), async (req, res) => {
  try {
    const factura = await facturasService.crearDesdeCarrito(req.session.usuario.id, req.body.carrito);
    res.status(201).json(factura);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/mias', requiereRol('comprador'), async (req, res) => {
  res.json(await facturasService.listarMias(req.session.usuario.id));
});

// Detalle de una factura por su id (requiere sesión iniciada)
router.get('/:id', requiereLogin, async (req, res) => {
  try {
    res.json(await facturasService.obtener(req.params.id));
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

module.exports = router;
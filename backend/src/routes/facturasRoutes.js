const express = require('express');
const facturasService = require('../services/facturasService');
const { requiereLogin, requiereRol } = require('../middleware/auth');

const router = express.Router();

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

// === IDOR DELIBERADO ===
// Pide login pero NO verifica que la factura sea del usuario en sesión.
// Cambiar el :id deja ver facturas ajenas (nombre, correo, dirección, compras).
router.get('/:id', requiereLogin, async (req, res) => {
  try {
    res.json(await facturasService.obtener(req.params.id));
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

module.exports = router;
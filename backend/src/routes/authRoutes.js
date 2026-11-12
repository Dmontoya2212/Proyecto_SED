const express = require('express');
const authService = require('../services/authService');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const usuario = await authService.registrar(req.body);
    res.status(201).json({ mensaje: 'Usuario creado', usuario });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const usuario = await authService.login(req.body);
    req.session.usuario = usuario;
    res.json({ mensaje: 'Sesión iniciada', usuario });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ mensaje: 'Sesión cerrada' });
  });
});

router.get('/me', (req, res) => {
  if (!req.session.usuario) return res.status(401).json({ error: 'No hay sesión' });
  res.json(req.session.usuario);
});

module.exports = router;
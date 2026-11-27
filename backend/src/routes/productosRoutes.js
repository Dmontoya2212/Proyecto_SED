const express = require('express');
const productosService = require('../services/productosService');
const { requiereRol } = require('../middleware/auth');
const { subirImagen } = require('../middleware/upload');
const { validarIdParam } = require('../middleware/validarId');

const router = express.Router();

// Valida que cualquier :id de este router sea un entero válido antes de consultar
router.param('id', validarIdParam);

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
// IMPORTANTE: Definida antes de /:id para evitar colisiones de rutas con :id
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

// Vendedor/Admin: crear producto (soporta upload multipart con campo 'imagen')
router.post('/', requiereRol('vendedor', 'administrador'), subirImagen('imagen'), async (req, res) => {
  try {
    // Si se subió archivo con multer, generar la ruta accesible públicamente
    const imagen_url = req.file ? `/uploads/${req.file.filename}` : req.body.imagen_url;
    const datos = {
      ...req.body,
      imagen_url,
      vendedorId: req.session.usuario.id,
    };
    const nuevoProducto = await productosService.crear(datos, req.session.usuario);
    res.status(201).json(nuevoProducto);
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

// Vendedor/Admin: editar producto (soporta subida de imagen)
router.put('/:id', requiereRol('vendedor', 'administrador'), subirImagen('imagen'), async (req, res) => {
  try {
    const datos = { ...req.body };
    // Si se subió un archivo nuevo, actualizar imagen_url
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

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Directorio de destino para imágenes subidas (backend/uploads)
const uploadDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuración de almacenamiento en disco seguro
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generación de nombre seguro aleatorio (mitiga Path Traversal y sobreescrituras)
    const ext = path.extname(file.originalname).toLowerCase();
    const hash = crypto.randomBytes(8).toString('hex');
    const safeName = `prod_${Date.now()}_${hash}${ext}`;
    cb(null, safeName);
  },
});

// Whitelist estricta de extensiones y MIME types (mitiga Arbitrary File Upload / RCE)
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();

  if (!ALLOWED_EXTENSIONS.includes(ext) || !ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    const error = new Error('Solo se permiten imágenes válidas (JPG, JPEG, PNG, WebP o GIF)');
    error.status = 400;
    return cb(error, false);
  }

  cb(null, true);
}

// Límite de tamaño: máximo 5MB por archivo (mitiga DoS por almacenamiento/memoria)
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
});

/**
 * Middleware para envolver multer y manejar errores de validación de forma amigable en JSON
 */
function subirImagen(nombreCampo = 'imagen') {
  const handler = upload.single(nombreCampo);
  return (req, res, next) => {
    handler(req, res, (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ error: 'La imagen excede el límite máximo permitido de 5 MB' });
        }
        return res.status(400).json({ error: err.message || 'Error al procesar la imagen' });
      }
      next();
    });
  };
}

module.exports = { upload, subirImagen, uploadDir };

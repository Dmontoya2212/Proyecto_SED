// Valida que el parámetro de ruta :id sea un entero positivo dentro del rango
// válido antes de llegar a la consulta. Si no lo es, responde 404 genérico
// (evita que un id inválido llegue a PostgreSQL y filtre su mensaje de error).
function validarIdParam(req, res, next, id) {
  const n = Number(id);
  if (!/^\d+$/.test(id) || n < 1 || n > 2147483647) {
    return res.status(404).json({ error: 'Recurso no encontrado' });
  }
  next();
}

module.exports = { validarIdParam };

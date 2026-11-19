const contenido = document.getElementById('contenido');

const ROLES = { comprador: 'Comprador', vendedor: 'Vendedor', administrador: 'Administrador' };

function fila(etiqueta, valor) {
  const p = el('p', 'dato');
  p.append(el('span', 'texto-suave', `${etiqueta}: `), el('strong', '', valor || 'No registrado'));
  return p;
}

async function iniciar() {
  // Los datos salen de GET /auth/me (vía montarNavbar), nunca de un id en la URL
  const usuario = await montarNavbar('perfil');
  if (!usuario) {
    window.location.href = LOGIN_URL;
    return;
  }

  const datos = el('div', 'factura-datos');
  datos.append(
    fila('Nombre', usuario.nombre),
    fila('Correo', usuario.email),
    fila('Rol', ROLES[usuario.rol] || usuario.rol),
    fila('Dirección de envío', usuario.direccion)
  );

  const acciones = el('div', 'factura-acciones');
  if (usuario.rol === 'comprador') {
    acciones.appendChild(enlace('Mis compras', '/factura.html', 'btn'));
  }
  acciones.appendChild(enlace('Ir al catálogo', '/index.html', 'btn btn-outline'));

  contenido.replaceChildren(datos, acciones);
}

iniciar();
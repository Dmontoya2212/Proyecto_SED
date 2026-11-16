const contenido = document.getElementById('contenido');
// El id viene de la URL: ?id=5
const id = new URLSearchParams(window.location.search).get('id');

function mensaje(texto, tipo) {
  contenido.replaceChildren(el('div', `alert alert-${tipo}`, texto));
}

function fila(etiqueta, valor) {
  const p = el('p', 'dato');
  p.append(el('span', 'texto-suave', `${etiqueta}: `), el('strong', '', valor || 'No registrado'));
  return p;
}

async function verFactura(idFactura) {
  // La ruta GET /facturas/:id tiene un IDOR deliberado en el backend
  // (facturasService.obtener). Aquí solo mostramos lo que responda el servidor.
  const res = await fetch(`/facturas/${encodeURIComponent(idFactura)}`);
  if (res.status === 401) {
    window.location.href = LOGIN_URL;
    return;
  }
  if (!res.ok) {
    mensaje('Factura no encontrada.', 'error');
    return;
  }
  const f = await res.json();

  const titulo = el('h1', '', `Factura #${f.id}`);
  const fecha = el('p', 'texto-suave', new Date(f.fecha).toLocaleString('es'));

  const datos = el('div', 'factura-datos');
  datos.append(fila('Nombre', f.nombre), fila('Correo', f.email), fila('Dirección de envío', f.direccion));

  const tabla = el('table', 'table');
  const cabecera = el('thead');
  const filaCabecera = el('tr');
  ['Producto', 'Cantidad', 'Precio unitario', 'Subtotal'].forEach((t) => filaCabecera.appendChild(el('th', '', t)));
  cabecera.appendChild(filaCabecera);

  const cuerpo = el('tbody');
  (f.items || []).forEach((it) => {
    const tr = el('tr');
    tr.append(
      el('td', '', it.producto_nombre),
      el('td', '', String(it.cantidad)),
      el('td', '', dinero(it.precio_unitario)),
      el('td', '', dinero(Number(it.precio_unitario) * it.cantidad))
    );
    cuerpo.appendChild(tr);
  });
  tabla.append(cabecera, cuerpo);

  const envoltorio = el('div', 'table-wrap');
  envoltorio.appendChild(tabla);

  const total = el('p', 'resumen-total', `Total: ${dinero(f.total)}`);
  const acciones = el('div', 'factura-acciones');
  acciones.append(enlace('Seguir comprando', '/index.html', 'btn'), enlace('Mis compras', '/factura.html', 'btn btn-outline'));

  contenido.replaceChildren(titulo, fecha, datos, envoltorio, total, acciones);
}

async function listarMias() {
  const res = await fetch('/facturas/mias');
  if (res.status === 401) {
    window.location.href = LOGIN_URL;
    return;
  }
  if (res.status === 403) {
    mensaje('Solo las cuentas de comprador tienen compras.', 'error');
    return;
  }
  if (!res.ok) {
    mensaje('No se pudieron cargar tus compras.', 'error');
    return;
  }
  const facturas = await res.json();

  const titulo = el('h1', '', 'Mis compras');
  if (facturas.length === 0) {
    contenido.replaceChildren(titulo, el('p', 'texto-suave', 'Aún no tienes compras.'), enlace('Explorar catálogo', '/index.html', 'btn'));
    return;
  }

  const tabla = el('table', 'table');
  const cabecera = el('thead');
  const filaCabecera = el('tr');
  ['Factura', 'Fecha', 'Total', ''].forEach((t) => filaCabecera.appendChild(el('th', '', t)));
  cabecera.appendChild(filaCabecera);

  const cuerpo = el('tbody');
  facturas.forEach((f) => {
    const tr = el('tr');
    const celdaVer = el('td');
    celdaVer.appendChild(enlace('Ver', `/factura.html?id=${f.id}`, 'btn btn-sm'));
    tr.append(el('td', '', `#${f.id}`), el('td', '', new Date(f.fecha).toLocaleString('es')), el('td', '', dinero(f.total)), celdaVer);
    cuerpo.appendChild(tr);
  });
  tabla.append(cabecera, cuerpo);

  const envoltorio = el('div', 'table-wrap');
  envoltorio.appendChild(tabla);
  contenido.replaceChildren(titulo, envoltorio);
}

async function iniciar() {
  montarNavbar('facturas');
  try {
    if (id) await verFactura(id);
    else await listarMias();
  } catch (err) {
    mensaje('No se pudo conectar con el servidor.', 'error');
  }
}

iniciar();
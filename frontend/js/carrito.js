const contenido = document.getElementById('contenido');
const avisos = document.getElementById('avisos');

let catalogo = new Map();

function mostrarError(texto) {
  avisos.replaceChildren(el('div', 'alert alert-error', texto));
}

// Quita de la bolsa lo que ya no existe o no tiene stock, y ajusta cantidades.
function sincronizar() {
  const original = Bolsa.leer();
  const ajustadas = [];
  original.forEach((l) => {
    const producto = catalogo.get(l.producto_id);
    if (!producto || producto.stock <= 0) return;
    ajustadas.push({ producto_id: l.producto_id, cantidad: Math.min(l.cantidad, producto.stock) });
  });
  if (JSON.stringify(original) !== JSON.stringify(ajustadas)) Bolsa.guardar(ajustadas);
}

function boton(texto, clase, accion, id) {
  const b = el('button', clase, texto);
  b.type = 'button';
  b.dataset.accion = accion;
  if (id !== undefined) b.dataset.id = id;
  return b;
}

function pintar() {
  const lineas = Bolsa.leer();

  if (lineas.length === 0) {
    const vacio = el('div', 'bolsa-vacia');
    vacio.append(
      el('h2', '', 'Tu bolsa está vacía'),
      el('p', 'texto-suave', 'Explora el catálogo y encuentra una pieza con historia.'),
      enlace('Explorar catálogo', '/index.html', 'btn')
    );
    contenido.replaceChildren(vacio);
    return;
  }

  const tabla = el('table', 'table');
  const cabecera = el('thead');
  const filaCabecera = el('tr');
  ['Producto', 'Precio', 'Cantidad', 'Subtotal', ''].forEach((t) => filaCabecera.appendChild(el('th', '', t)));
  cabecera.appendChild(filaCabecera);

  const cuerpo = el('tbody');
  let total = 0;

  lineas.forEach((l) => {
    const p = catalogo.get(l.producto_id);
    const subtotal = Number(p.precio) * l.cantidad;
    total += subtotal;

    const fila = el('tr');
    const celdaCantidad = el('td');
    const control = el('div', 'cantidad-control');
    control.append(
      boton('−', 'btn btn-outline btn-sm', 'menos', p.id),
      el('span', '', String(l.cantidad)),
      boton('+', 'btn btn-outline btn-sm', 'mas', p.id)
    );
    celdaCantidad.appendChild(control);

    const celdaQuitar = el('td');
    celdaQuitar.appendChild(boton('Quitar', 'btn btn-danger btn-sm', 'quitar', p.id));

    fila.append(el('td', '', p.nombre), el('td', '', dinero(p.precio)), celdaCantidad, el('td', '', dinero(subtotal)), celdaQuitar);
    cuerpo.appendChild(fila);
  });

  tabla.append(cabecera, cuerpo);
  const envoltorio = el('div', 'table-wrap');
  envoltorio.appendChild(tabla);

  const resumen = el('div', 'resumen');
  resumen.append(
    el('p', 'resumen-total', `Total: ${dinero(total)}`),
    boton('Generar factura', 'btn', 'generar')
  );

  contenido.replaceChildren(envoltorio, resumen);
}

async function generarFactura(botonGenerar) {
  avisos.replaceChildren();
  botonGenerar.disabled = true;
  try {
    const carrito = Bolsa.leer().map((l) => ({ producto_id: l.producto_id, cantidad: l.cantidad }));
    const res = await fetch('/facturas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ carrito }),
    });

    if (res.status === 401) {
      window.location.href = LOGIN_URL;
      return;
    }
    const datos = await res.json().catch(() => ({}));

    if (res.status === 403) {
      mostrarError('Solo las cuentas de comprador pueden generar facturas.');
    } else if (!res.ok) {
      mostrarError(datos.error || 'No se pudo generar la factura.');
    } else {
      Bolsa.vaciar();
      window.location.href = `/factura.html?id=${datos.id}`;
      return;
    }
  } catch (err) {
    mostrarError('No se pudo conectar con el servidor.');
  }
  botonGenerar.disabled = false;
}

contenido.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-accion]');
  if (!b) return;
  const accion = b.dataset.accion;

  if (accion === 'generar') {
    generarFactura(b);
    return;
  }

  const id = Number(b.dataset.id);
  const producto = catalogo.get(id);
  if (!producto) return;
  const actual = Bolsa.cantidadDe(id);

  if (accion === 'mas') {
    if (actual + 1 > producto.stock) {
      mostrarError('No hay más unidades disponibles de este producto.');
      return;
    }
    Bolsa.fijar(id, actual + 1);
  } else if (accion === 'menos') {
    Bolsa.fijar(id, actual - 1);
  } else if (accion === 'quitar') {
    Bolsa.fijar(id, 0);
  }
  avisos.replaceChildren();
  pintar();
});

async function iniciar() {
  montarNavbar('carrito');
  try {
    const res = await fetch('/productos');
    if (!res.ok) throw new Error('respuesta no valida');
    const lista = await res.json();
    catalogo = new Map(lista.map((p) => [p.id, p]));
  } catch (err) {
    contenido.replaceChildren(el('p', 'texto-suave', 'No se pudo cargar la bolsa.'));
    return;
  }
  sincronizar();
  pintar();
}

iniciar();
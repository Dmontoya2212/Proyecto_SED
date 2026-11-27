const grid = document.getElementById('grid-productos');
const buscador = document.getElementById('busqueda');
const filtroCategorias = document.getElementById('chips');
const contador = document.getElementById('contador');
const avisos = document.getElementById('avisos');

let productos = [];
let sesion = null;
let categoriaActiva = '';
let temporizador;

function aviso(texto, tipo) {
  avisos.replaceChildren(el('div', `alert alert-${tipo}`, texto));
  clearTimeout(temporizador);
  temporizador = setTimeout(() => avisos.replaceChildren(), 3000);
}

function crearFiltro(etiqueta, clave) {
  const boton = el('button', clave === categoriaActiva ? 'btn btn-sm' : 'btn btn-outline btn-sm', etiqueta);
  boton.type = 'button';
  boton.dataset.categoria = clave;
  return boton;
}

function armarFiltros() {
  const vistas = new Map();
  productos.forEach((p) => {
    if (!p.categoria) return;
    const clave = p.categoria.toLowerCase();
    if (!vistas.has(clave)) vistas.set(clave, p.categoria);
  });
  const botones = [crearFiltro('Todos', '')];
  vistas.forEach((etiqueta, clave) => botones.push(crearFiltro(etiqueta, clave)));
  filtroCategorias.replaceChildren(...botones);
}

function crearTarjeta(p) {
  const card = el('article', 'card');
  const clase = (p.categoria || '').toLowerCase();
  if (/^[a-z]+$/.test(clase)) card.classList.add(`card-${clase}`);

  if (p.imagen_url) {
    const img = el('img', 'card-img');
    img.src = p.imagen_url;
    img.alt = p.nombre;
    card.appendChild(img);
  } else {
    card.appendChild(el('div', 'card-img sin-imagen'));
  }

  const disponible = p.stock > 0;
  const pie = el('div', 'producto-pie');
  pie.append(
    el('p', 'price', dinero(p.precio)),
    el('span', disponible ? 'stock-ok' : 'stock-agotado', disponible ? `${p.stock} disponibles` : 'Agotado')
  );

  const boton = el('button', 'btn btn-outline btn-bolsa', 'Agregar a la bolsa');
  boton.type = 'button';
  boton.dataset.id = p.id;
  boton.disabled = !disponible;

  const cuerpo = el('div', 'card-body');
  cuerpo.append(el('small', '', p.categoria || 'Sin categoría'), el('h3', '', p.nombre), pie, boton);
  card.appendChild(cuerpo);
  return card;
}

function pintar() {
  const texto = buscador.value.trim().toLowerCase();
  const filtrados = productos.filter((p) => {
    const coincideCategoria = !categoriaActiva || (p.categoria || '').toLowerCase() === categoriaActiva;
    const coincideTexto = !texto || p.nombre.toLowerCase().includes(texto);
    return coincideCategoria && coincideTexto;
  });
  contador.textContent = `${filtrados.length} resultados`;
  if (filtrados.length === 0) {
    grid.replaceChildren(el('p', 'texto-suave', 'No hay productos que coincidan.'));
    return;
  }
  grid.replaceChildren(...filtrados.map(crearTarjeta));
}

async function cargar() {
  try {
    const res = await fetch('/productos');
    if (!res.ok) throw new Error('respuesta no valida');
    productos = await res.json();
    armarFiltros();
    pintar();
  } catch (err) {
    contador.textContent = '';
    grid.replaceChildren(el('p', 'texto-suave', 'No se pudo cargar el catálogo.'));
  }
}

buscador.addEventListener('input', pintar);

filtroCategorias.addEventListener('click', (e) => {
  const boton = e.target.closest('button[data-categoria]');
  if (!boton) return;
  categoriaActiva = boton.dataset.categoria;
  armarFiltros();
  pintar();
});

grid.addEventListener('click', (e) => {
  const boton = e.target.closest('.btn-bolsa');
  if (!boton) return;
    if (sesion && sesion.rol !== 'comprador') {
    aviso('Solo las cuentas de comprador pueden usar la bolsa.', 'error');
    return;
  }
  const id = Number(boton.dataset.id);
  const producto = productos.find((p) => p.id === id);
  if (!producto) return;
  const actual = Bolsa.cantidadDe(id);
  if (actual + 1 > producto.stock) {
    aviso('No hay más unidades disponibles de este producto.', 'error');
    return;
  }
  Bolsa.fijar(id, actual + 1);
  aviso(`${producto.nombre} se agregó a la bolsa.`, 'success');
});


montarNavbar('catalogo').then((u) => { sesion = u; });
cargar();
const MONEDA = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const LOGIN_URL = '/login.html';      // confirmar con Diego
const REGISTRO_URL = '/registro.html'; // confirmar con Diego
const CLAVE_BOLSA = 'retromarket_bolsa';

function dinero(valor) {
  return MONEDA.format(Number(valor));
}
function fechaHora(valor) {
return new Date(valor).toLocaleString('es-ES');}
function el(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

function enlace(texto, href, clase) {
  const a = el('a', clase, texto);
  a.href = href;
  return a;
}

const Bolsa = {
  leer() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE_BOLSA));
      if (!Array.isArray(datos)) return [];
      return datos.filter((l) => Number.isInteger(l.producto_id) && Number.isInteger(l.cantidad) && l.cantidad > 0);
    } catch (err) {
      return [];
    }
  },
  guardar(lineas) {
    try {
      localStorage.setItem(CLAVE_BOLSA, JSON.stringify(lineas));
    } catch (err) {
      // sin almacenamiento disponible: la bolsa no se guarda
    }
    window.dispatchEvent(new Event('bolsa:cambio'));
  },
  cantidadDe(id) {
    const linea = this.leer().find((l) => l.producto_id === id);
    return linea ? linea.cantidad : 0;
  },
  fijar(id, cantidad) {
    const lineas = this.leer();
    const i = lineas.findIndex((l) => l.producto_id === id);
    if (cantidad <= 0) {
      if (i >= 0) lineas.splice(i, 1);
    } else if (i >= 0) {
      lineas[i].cantidad = cantidad;
    } else {
      lineas.push({ producto_id: id, cantidad });
    }
    this.guardar(lineas);
  },
  total() {
    return this.leer().reduce((suma, l) => suma + l.cantidad, 0);
  },
  vaciar() {
    this.guardar([]);
  },
};

async function obtenerSesion() {
  try {
    const res = await fetch('/auth/me');
    return res.ok ? await res.json() : null;
  } catch (err) {
    return null;
  }
}

async function cerrarSesion() {
  try {
    await fetch('/auth/logout', { method: 'POST' });
  } catch (err) {
    // aunque falle, volvemos al inicio
  }
  window.location.href = '/index.html';
}

function pintarContador() {
  const boton = document.querySelector('[data-bolsa]');
  if (boton) boton.textContent = `Bolsa (${Bolsa.total()})`;
}

async function montarNavbar(activa) {
  const usuario = await obtenerSesion();
  const header = document.getElementById('navbar');
  header.className = 'navbar';

  const contenedor = el('div', 'container');

  const logo = enlace('RETRO', '/index.html', 'navbar-logo');
  logo.appendChild(el('span', '', 'MARKET'));

  const links = el('nav', 'navbar-links');
  links.appendChild(enlace('Catálogo', '/index.html', activa === 'catalogo' ? 'active' : ''));
  if (usuario && usuario.rol === 'comprador') {
    links.appendChild(enlace('Mis compras', '/factura.html', activa === 'facturas' ? 'active' : ''));
  }
  if (usuario && usuario.rol === 'vendedor') {
    links.appendChild(enlace('Mis productos', '/vendedor.html', activa === 'vendedor' ? 'active' : ''));
  }
  if (usuario && usuario.rol === 'administrador') {
    links.appendChild(enlace('Productos', '/admin-productos.html', activa === 'admin-productos' ? 'active' : ''));
    links.appendChild(enlace('Usuarios', '/admin-usuarios.html', activa === 'admin-usuarios' ? 'active' : ''));
    links.appendChild(enlace('Mis productos', '/vendedor.html', activa === 'vendedor' ? 'active' : ''));
  }

  const acciones = el('div', 'navbar-actions');
  if (!usuario || usuario.rol === 'comprador') {
    const bolsa = enlace('', '/carrito.html', 'btn btn-outline btn-sm');
    bolsa.dataset.bolsa = '';
    acciones.appendChild(bolsa);
  }

  if (usuario) {
    acciones.appendChild(enlace(`${usuario.nombre || 'Usuario'} · ${usuario.rol}`, '/perfil.html', 'navbar-usuario'));    const salir = el('button', 'btn btn-sm', 'Salir');
    salir.type = 'button';
    salir.addEventListener('click', cerrarSesion);
    acciones.appendChild(salir);
  } else {
    acciones.appendChild(enlace('Crear cuenta', REGISTRO_URL, 'btn btn-outline btn-sm'));
    acciones.appendChild(enlace('Iniciar sesión', LOGIN_URL, 'btn btn-sm'));
  }

  contenedor.append(logo, links, acciones);
  header.replaceChildren(contenedor);

  pintarContador();
  window.addEventListener('bolsa:cambio', pintarContador);
  window.addEventListener('storage', pintarContador);
  return usuario;
}

// Botón "Mostrar / Ocultar" junto a los campos de contraseña
function activarOjo(input) {
  if (input.dataset.ojo) return;
  input.dataset.ojo = '1';

  const caja = el('div', 'campo-password');
  input.parentNode.insertBefore(caja, input);
  caja.appendChild(input);

  const boton = el('button', 'ojo-password', 'Mostrar');
  boton.type = 'button';
  boton.setAttribute('aria-label', 'Mostrar contraseña');
  boton.addEventListener('click', () => {
    const visible = input.type === 'text';
    input.type = visible ? 'password' : 'text';
    boton.textContent = visible ? 'Mostrar' : 'Ocultar';
    boton.setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña');
  });
  caja.appendChild(boton);
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('input[type="password"]').forEach(activarOjo);
});
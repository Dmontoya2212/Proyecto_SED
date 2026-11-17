const avisos = document.getElementById('avisos');
const seccionFormulario = document.getElementById('seccion-formulario');
const formProducto = document.getElementById('form-producto');
const formTitulo = document.getElementById('form-titulo');
const tablaProductos = document.getElementById('tabla-productos');
const contenedorTabla = document.getElementById('contenedor-tabla');
const estadoVacio = document.getElementById('estado-vacio');

const inputId = document.getElementById('producto-id');
const inputNombre = document.getElementById('nombre');
const selectCategoria = document.getElementById('categoria');
const inputPrecio = document.getElementById('precio');
const inputStock = document.getElementById('stock');
const inputImagen = document.getElementById('imagen_url');
const inputDescripcion = document.getElementById('descripcion');
const btnGuardar = document.getElementById('btn-guardar');

const btnNuevoProducto = document.getElementById('btn-nuevo-producto');
const btnCerrarForm = document.getElementById('btn-cerrar-form');
const btnCancelar = document.getElementById('btn-cancelar');
const btnVacioNuevo = document.getElementById('btn-vacio-nuevo');

let misProductos = [];
let temporizadorAviso;

function mostrarAviso(texto, tipo = 'error') {
  clearTimeout(temporizadorAviso);
  avisos.replaceChildren(el('div', `alert alert-${tipo}`, texto));
  if (tipo === 'success') {
    temporizadorAviso = setTimeout(() => avisos.replaceChildren(), 4000);
  }
}

function limpiarErroresCampos() {
  document.querySelectorAll('.form-field.error').forEach((campo) => {
    campo.classList.remove('error');
  });
}

function marcarErrorCampo(campoId, mensaje) {
  const campo = document.getElementById(campoId);
  if (!campo) return;
  campo.classList.add('error');
  const small = campo.querySelector('small');
  if (small && mensaje) {
    small.textContent = mensaje;
  }
}

function abrirFormulario(producto = null) {
  limpiarErroresCampos();
  avisos.replaceChildren();

  if (producto) {
    formTitulo.textContent = `Editar producto #${producto.id}`;
    inputId.value = producto.id;
    inputNombre.value = producto.nombre || '';
    selectCategoria.value = producto.categoria || 'Consolas';
    inputPrecio.value = producto.precio || '';
    inputStock.value = producto.stock != null ? producto.stock : 0;
    inputImagen.value = producto.imagen_url || '';
    inputDescripcion.value = producto.descripcion || '';
    btnGuardar.textContent = 'Actualizar producto';
  } else {
    formTitulo.textContent = 'Publicar nuevo producto';
    formProducto.reset();
    inputId.value = '';
    selectCategoria.value = 'Consolas';
    btnGuardar.textContent = 'Guardar producto';
  }

  seccionFormulario.style.display = 'block';
  seccionFormulario.scrollIntoView({ behavior: 'smooth', block: 'start' });
  inputNombre.focus();
}

function cerrarFormulario() {
  seccionFormulario.style.display = 'none';
  formProducto.reset();
  inputId.value = '';
  limpiarErroresCampos();
}

function pintarTabla() {
  tablaProductos.replaceChildren();

  if (!misProductos || misProductos.length === 0) {
    contenedorTabla.style.display = 'none';
    estadoVacio.style.display = 'block';
    return;
  }

  contenedorTabla.style.display = 'block';
  estadoVacio.style.display = 'none';

  misProductos.forEach((p) => {
    const fila = el('tr');

    // Celda de imagen miniatura
    const celdaImg = el('td');
    if (p.imagen_url) {
      const img = el('img', 'mini-thumbnail');
      img.src = p.imagen_url;
      img.alt = p.nombre;
      img.style.width = '48px';
      img.style.height = '48px';
      img.style.objectFit = 'cover';
      img.style.borderRadius = 'var(--radius)';
      celdaImg.appendChild(img);
    } else {
      const sinImg = el('div', 'mini-thumbnail sin-imagen');
      sinImg.style.width = '48px';
      sinImg.style.height = '48px';
      sinImg.style.display = 'flex';
      sinImg.style.alignItems = 'center';
      sinImg.style.justifyContent = 'center';
      sinImg.style.color = 'var(--muted)';
      sinImg.style.fontSize = '10px';
      sinImg.textContent = 'Sin foto';
      celdaImg.appendChild(sinImg);
    }

    // Celda de nombre y extracto
    const celdaNombre = el('td');
    const fuerte = el('strong', '', p.nombre);
    fuerte.style.display = 'block';
    celdaNombre.appendChild(fuerte);
    if (p.descripcion) {
      const desc = el('small', 'texto-suave', p.descripcion.length > 60 ? `${p.descripcion.slice(0, 60)}...` : p.descripcion);
      celdaNombre.appendChild(desc);
    }

    // Celda categoría
    const celdaCategoria = el('td', '', p.categoria || 'Sin categoría');

    // Celda precio
    const celdaPrecio = el('td', 'price', dinero(p.precio));
    celdaPrecio.style.fontSize = '15px';
    celdaPrecio.style.marginBottom = '0';

    // Celda stock
    const celdaStock = el('td', '', String(p.stock));

    // Celda estado con badge
    const celdaEstado = el('td');
    if (p.stock > 0) {
      const badge = el('span', 'badge badge-success', 'En stock');
      celdaEstado.appendChild(badge);
    } else {
      const badge = el('span', 'badge badge-error', 'Agotado');
      celdaEstado.appendChild(badge);
    }

    // Celda acciones (Botón editar)
    const celdaAcciones = el('td');
    celdaAcciones.style.textAlign = 'right';
    const btnEditar = el('button', 'btn btn-outline btn-sm', 'Editar');
    btnEditar.type = 'button';
    btnEditar.dataset.accion = 'editar';
    btnEditar.dataset.id = p.id;
    celdaAcciones.appendChild(btnEditar);

    fila.append(celdaImg, celdaNombre, celdaCategoria, celdaPrecio, celdaStock, celdaEstado, celdaAcciones);
    tablaProductos.appendChild(fila);
  });
}

async function cargarMisProductos() {
  try {
    const res = await fetch('/productos/mis-productos');
    if (res.status === 401) {
      window.location.href = LOGIN_URL;
      return;
    }
    if (res.status === 403) {
      mostrarAviso('Acceso denegado: solo los vendedores pueden ver este panel.', 'error');
      return;
    }
    if (!res.ok) {
      throw new Error('Error al cargar la lista de productos');
    }
    misProductos = await res.json();
    pintarTabla();
  } catch (err) {
    mostrarAviso(err.message, 'error');
  }
}

async function guardarProducto(e) {
  e.preventDefault();
  limpiarErroresCampos();
  avisos.replaceChildren();

  const id = inputId.value;
  const nombre = inputNombre.value.trim();
  const categoria = selectCategoria.value;
  const precio = parseFloat(inputPrecio.value);
  const stock = parseInt(inputStock.value, 10);
  const imagen_url = inputImagen.value.trim();
  const descripcion = inputDescripcion.value.trim();

  let hayErrores = false;

  if (!nombre || nombre.length < 3) {
    marcarErrorCampo('campo-nombre', 'El nombre debe tener al menos 3 caracteres');
    hayErrores = true;
  }

  if (isNaN(precio) || precio <= 0) {
    marcarErrorCampo('campo-precio', 'El precio debe ser un número mayor a 0');
    hayErrores = true;
  }

  if (isNaN(stock) || stock < 0) {
    marcarErrorCampo('campo-stock', 'El stock debe ser un entero mayor o igual a 0');
    hayErrores = true;
  }

  if (hayErrores) return;

  const payload = {
    nombre,
    categoria,
    precio,
    stock,
    imagen_url,
    descripcion,
  };

  btnGuardar.disabled = true;
  btnGuardar.textContent = 'Guardando...';

  try {
    const url = id ? `/productos/${id}` : '/productos';
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Ocurrió un error al guardar el producto');
    }

    mostrarAviso(
      id ? 'Producto actualizado correctamente.' : 'Producto publicado con éxito.',
      'success'
    );
    cerrarFormulario();
    await cargarMisProductos();
  } catch (err) {
    mostrarAviso(err.message, 'error');
  } finally {
    btnGuardar.disabled = false;
    btnGuardar.textContent = id ? 'Actualizar producto' : 'Guardar producto';
  }
}

// Delegación de eventos para la tabla (botón editar)
tablaProductos.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-accion="editar"]');
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const producto = misProductos.find((p) => p.id === id);
  if (producto) {
    abrirFormulario(producto);
  }
});

// Eventos de botones y formulario
btnNuevoProducto.addEventListener('click', () => abrirFormulario());
btnCerrarForm.addEventListener('click', cerrarFormulario);
btnCancelar.addEventListener('click', cerrarFormulario);
btnVacioNuevo.addEventListener('click', () => abrirFormulario());
formProducto.addEventListener('submit', guardarProducto);

// Inicialización de la vista
document.addEventListener('DOMContentLoaded', async () => {
  const usuario = await montarNavbar('vendedor');
  if (!usuario) {
    window.location.href = LOGIN_URL;
    return;
  }
  if (usuario.rol !== 'vendedor' && usuario.rol !== 'administrador') {
    mostrarAviso('Esta sección es exclusiva para vendedores registrados.', 'error');
    setTimeout(() => {
      window.location.href = '/index.html';
    }, 2500);
    return;
  }

  await cargarMisProductos();
});

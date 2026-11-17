const avisos = document.getElementById('avisos');
const seccionFormulario = document.getElementById('seccion-formulario');
const formProducto = document.getElementById('form-producto');
const formTitulo = document.getElementById('form-titulo');
const tablaProductos = document.getElementById('tabla-productos');
const contenedorTabla = document.getElementById('contenedor-tabla');
const estadoVacio = document.getElementById('estado-vacio');

const buscador = document.getElementById('busqueda');
const chipsCategorias = document.getElementById('chips-categorias');
const contadorProductos = document.getElementById('contador-productos');

const inputId = document.getElementById('producto-id');
const inputImagenActualUrl = document.getElementById('imagen-actual-url');
const inputNombre = document.getElementById('nombre');
const selectCategoria = document.getElementById('categoria');
const selectVendedor = document.getElementById('vendedor_id');
const inputPrecio = document.getElementById('precio');
const inputStock = document.getElementById('stock');
const inputDescripcion = document.getElementById('descripcion');

// Dropzone y previsualización
const dropzone = document.getElementById('dropzone');
const inputImagen = document.getElementById('imagen');
const dropzoneError = document.getElementById('dropzone-error');
const previewContenedor = document.getElementById('preview-contenedor');
const imgPreview = document.getElementById('img-preview');
const txtPreviewNombre = document.getElementById('txt-preview-nombre');
const txtPreviewInfo = document.getElementById('txt-preview-info');
const btnCambiarImagen = document.getElementById('btn-cambiar-imagen');
const btnQuitarImagen = document.getElementById('btn-quitar-imagen');

const btnGuardar = document.getElementById('btn-guardar');
const btnNuevoProducto = document.getElementById('btn-nuevo-producto');
const btnCerrarForm = document.getElementById('btn-cerrar-form');
const btnCancelar = document.getElementById('btn-cancelar');

let todosProductos = [];
let listaVendedores = [];
let categoriaActiva = '';
let textoBusqueda = '';
let temporizadorAviso;
let objetoUrlTemporal = null;
let sesionActual = null;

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
  if (dropzoneError) {
    dropzoneError.style.display = 'none';
    dropzoneError.textContent = '';
  }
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

function marcarErrorDropzone(mensaje) {
  const campo = document.getElementById('campo-imagen');
  if (campo) campo.classList.add('error');
  if (dropzoneError) {
    dropzoneError.textContent = mensaje;
    dropzoneError.style.display = 'block';
  }
}

function limpiarPrevisualizacion() {
  if (objetoUrlTemporal) {
    URL.revokeObjectURL(objetoUrlTemporal);
    objetoUrlTemporal = null;
  }
  imgPreview.src = '';
  txtPreviewNombre.textContent = '';
  txtPreviewInfo.textContent = '';
  previewContenedor.style.display = 'none';
  if (dropzone) dropzone.style.display = 'flex';
  if (dropzoneError) {
    dropzoneError.style.display = 'none';
    dropzoneError.textContent = '';
  }
}

function procesarArchivoSeleccionado(archivo) {
  limpiarErroresCampos();
  if (!archivo) return;

  const formatosValidos = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!formatosValidos.includes(archivo.type)) {
    marcarErrorDropzone('Solo se permiten imágenes válidas (JPG, PNG, WebP o GIF)');
    inputImagen.value = '';
    return;
  }

  if (archivo.size > 5 * 1024 * 1024) {
    marcarErrorDropzone('El archivo supera el tamaño máximo permitido (5 MB)');
    inputImagen.value = '';
    return;
  }

  try {
    const dt = new DataTransfer();
    dt.items.add(archivo);
    inputImagen.files = dt.files;
  } catch (err) {
    // Fallback silencioso si el navegador no permite fijar input.files
  }

  if (objetoUrlTemporal) {
    URL.revokeObjectURL(objetoUrlTemporal);
  }
  objetoUrlTemporal = URL.createObjectURL(archivo);
  imgPreview.src = objetoUrlTemporal;
  txtPreviewNombre.textContent = archivo.name;
  txtPreviewInfo.textContent = `${(archivo.size / 1024).toFixed(1)} KB · Listo para publicar`;

  dropzone.style.display = 'none';
  previewContenedor.style.display = 'flex';
}

function abrirFormulario(producto = null) {
  limpiarErroresCampos();
  avisos.replaceChildren();
  limpiarPrevisualizacion();
  inputImagen.value = '';

  if (producto) {
    formTitulo.textContent = `Editar producto #${producto.id} (Admin)`;
    inputId.value = producto.id;
    inputNombre.value = producto.nombre || '';
    selectCategoria.value = producto.categoria || 'Consolas';
    selectVendedor.value = producto.vendedor_id || (sesionActual ? sesionActual.id : '');
    inputPrecio.value = producto.precio || '';
    inputStock.value = producto.stock != null ? producto.stock : 0;
    inputDescripcion.value = producto.descripcion || '';
    inputImagenActualUrl.value = producto.imagen_url || '';

    if (producto.imagen_url) {
      imgPreview.src = producto.imagen_url;
      txtPreviewNombre.textContent = 'Foto actual';
      txtPreviewInfo.textContent = 'Guardada en el catálogo';
      dropzone.style.display = 'none';
      previewContenedor.style.display = 'flex';
    } else {
      dropzone.style.display = 'flex';
      previewContenedor.style.display = 'none';
    }

    btnGuardar.textContent = 'Actualizar producto';
  } else {
    formTitulo.textContent = 'Crear nuevo producto (Admin)';
    formProducto.reset();
    inputId.value = '';
    inputImagenActualUrl.value = '';
    selectCategoria.value = 'Consolas';
    if (sesionActual) selectVendedor.value = sesionActual.id;
    dropzone.style.display = 'flex';
    previewContenedor.style.display = 'none';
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
  inputImagenActualUrl.value = '';
  limpiarPrevisualizacion();
  limpiarErroresCampos();
}

// Configuración de Dropzone (Arrastrar y Soltar / Finder)
if (dropzone) {
  dropzone.addEventListener('click', (e) => {
    if (e.target !== inputImagen) {
      inputImagen.click();
    }
  });

  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      inputImagen.click();
    }
  });

  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((evento) => {
    dropzone.addEventListener(evento, (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
  });

  ['dragenter', 'dragover'].forEach((evento) => {
    dropzone.addEventListener(evento, () => {
      dropzone.classList.add('dragover');
    });
  });

  ['dragleave', 'drop'].forEach((evento) => {
    dropzone.addEventListener(evento, () => {
      dropzone.classList.remove('dragover');
    });
  });

  dropzone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    if (dt && dt.files && dt.files.length > 0) {
      procesarArchivoSeleccionado(dt.files[0]);
    }
  });
}

inputImagen.addEventListener('change', () => {
  if (inputImagen.files && inputImagen.files.length > 0) {
    procesarArchivoSeleccionado(inputImagen.files[0]);
  }
});

if (btnCambiarImagen) {
  btnCambiarImagen.addEventListener('click', () => {
    inputImagen.click();
  });
}

btnQuitarImagen.addEventListener('click', () => {
  inputImagen.value = '';
  inputImagenActualUrl.value = '';
  limpiarPrevisualizacion();
});

// Renderizado de Filtros de Categorías
function armarFiltrosCategorias() {
  const categorias = ['Todos', 'Consolas', 'Juegos', 'Accesorios'];
  const botones = categorias.map((cat) => {
    const clave = cat === 'Todos' ? '' : cat;
    const boton = el(
      'button',
      clave === categoriaActiva ? 'btn btn-sm' : 'btn btn-outline btn-sm',
      cat
    );
    boton.type = 'button';
    boton.dataset.categoria = clave;
    return boton;
  });
  chipsCategorias.replaceChildren(...botones);
}

chipsCategorias.addEventListener('click', (e) => {
  const boton = e.target.closest('button[data-categoria]');
  if (!boton) return;
  categoriaActiva = boton.dataset.categoria;
  armarFiltrosCategorias();
  pintarTabla();
});

buscador.addEventListener('input', () => {
  textoBusqueda = buscador.value.trim().toLowerCase();
  pintarTabla();
});

// Renderizado de la Tabla de Productos Global
function pintarTabla() {
  tablaProductos.replaceChildren();

  const filtrados = todosProductos.filter((p) => {
    const coincideCat = !categoriaActiva || (p.categoria || '') === categoriaActiva;
    const busquedaLower = textoBusqueda;
    const coincideTexto =
      !busquedaLower ||
      (p.nombre && p.nombre.toLowerCase().includes(busquedaLower)) ||
      (p.descripcion && p.descripcion.toLowerCase().includes(busquedaLower)) ||
      (p.categoria && p.categoria.toLowerCase().includes(busquedaLower)) ||
      (p.vendedor_nombre && p.vendedor_nombre.toLowerCase().includes(busquedaLower)) ||
      (p.vendedor_email && p.vendedor_email.toLowerCase().includes(busquedaLower));

    return coincideCat && coincideTexto;
  });

  contadorProductos.textContent = `${filtrados.length} de ${todosProductos.length} productos`;

  if (filtrados.length === 0) {
    contenedorTabla.style.display = 'none';
    estadoVacio.style.display = 'block';
    return;
  }

  contenedorTabla.style.display = 'block';
  estadoVacio.style.display = 'none';

  filtrados.forEach((p) => {
    const fila = el('tr');

    // Miniatura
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

    // Nombre y extracto
    const celdaNombre = el('td');
    const fuerte = el('strong', '', p.nombre);
    fuerte.style.display = 'block';
    celdaNombre.appendChild(fuerte);
    if (p.descripcion) {
      const desc = el('small', 'texto-suave', p.descripcion.length > 55 ? `${p.descripcion.slice(0, 55)}...` : p.descripcion);
      celdaNombre.appendChild(desc);
    }

    // Categoría
    const celdaCat = el('td', '', p.categoria || 'Sin categoría');

    // Vendedor
    const celdaVendedor = el('td');
    const vendedorTexto = el('span', '', p.vendedor_nombre || 'Desconocido');
    vendedorTexto.style.fontWeight = '600';
    vendedorTexto.style.display = 'block';
    celdaVendedor.appendChild(vendedorTexto);
    if (p.vendedor_email) {
      celdaVendedor.appendChild(el('small', 'texto-suave', p.vendedor_email));
    }

    // Precio
    const celdaPrecio = el('td', 'price', dinero(p.precio));
    celdaPrecio.style.fontSize = '15px';
    celdaPrecio.style.marginBottom = '0';

    // Stock
    const celdaStock = el('td', '', String(p.stock));

    // Estado con badge
    const celdaEstado = el('td');
    if (p.stock > 0) {
      celdaEstado.appendChild(el('span', 'badge badge-success', 'En stock'));
    } else {
      celdaEstado.appendChild(el('span', 'badge badge-error', 'Agotado'));
    }

    // Acciones: Editar y Eliminar
    const celdaAcciones = el('td');
    celdaAcciones.style.textAlign = 'right';
    const contBotones = el('div');
    contBotones.style.display = 'inline-flex';
    contBotones.style.gap = '8px';

    const btnEditar = el('button', 'btn btn-outline btn-sm', 'Editar');
    btnEditar.type = 'button';
    btnEditar.dataset.accion = 'editar';
    btnEditar.dataset.id = p.id;

    const btnEliminar = el('button', 'btn btn-danger btn-sm', 'Eliminar');
    btnEliminar.type = 'button';
    btnEliminar.dataset.accion = 'eliminar';
    btnEliminar.dataset.id = p.id;

    contBotones.append(btnEditar, btnEliminar);
    celdaAcciones.appendChild(contBotones);

    fila.append(celdaImg, celdaNombre, celdaCat, celdaVendedor, celdaPrecio, celdaStock, celdaEstado, celdaAcciones);
    tablaProductos.appendChild(fila);
  });
}

// Cargar vendedores para el selector del formulario
async function cargarVendedores() {
  try {
    const res = await fetch('/admin/vendedores');
    if (res.ok) {
      listaVendedores = await res.json();
      selectVendedor.replaceChildren();
      listaVendedores.forEach((v) => {
        const option = document.createElement('option');
        option.value = v.id;
        option.textContent = `${v.nombre} (${v.email}) · ${v.rol}`;
        selectVendedor.appendChild(option);
      });
    }
  } catch (err) {
    console.error('Error al cargar vendedores:', err);
  }
}

// Cargar todos los productos de la plataforma
async function cargarProductos() {
  try {
    const res = await fetch('/admin/productos');
    if (res.status === 401) {
      window.location.href = LOGIN_URL;
      return;
    }
    if (res.status === 403) {
      mostrarAviso('Acceso denegado: solo los administradores pueden gestionar productos globalmente.', 'error');
      return;
    }
    if (!res.ok) throw new Error('Error al cargar la lista de productos');

    todosProductos = await res.json();
    armarFiltrosCategorias();
    pintarTabla();
  } catch (err) {
    mostrarAviso(err.message, 'error');
  }
}

// Guardar o Actualizar producto (Admin)
async function guardarProducto(e) {
  e.preventDefault();
  limpiarErroresCampos();
  avisos.replaceChildren();

  const id = inputId.value;
  const nombre = inputNombre.value.trim();
  const categoria = selectCategoria.value;
  const vendedorId = selectVendedor.value;
  const precio = parseFloat(inputPrecio.value);
  const stock = parseInt(inputStock.value, 10);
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

  if (!vendedorId) {
    marcarErrorCampo('campo-vendedor', 'Debes seleccionar un vendedor');
    hayErrores = true;
  }

  if (hayErrores) return;

  const formData = new FormData();
  formData.append('nombre', nombre);
  formData.append('categoria', categoria);
  formData.append('vendedorId', vendedorId);
  formData.append('precio', precio);
  formData.append('stock', stock);
  formData.append('descripcion', descripcion);

  if (inputImagen.files && inputImagen.files[0]) {
    formData.append('imagen', inputImagen.files[0]);
  } else {
    formData.append('imagen_url', inputImagenActualUrl.value || '');
  }

  btnGuardar.disabled = true;
  btnGuardar.textContent = 'Guardando...';

  try {
    const url = id ? `/admin/productos/${id}` : '/admin/productos';
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      body: formData,
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Ocurrió un error al guardar el producto');
    }

    mostrarAviso(
      id ? 'Producto actualizado correctamente.' : 'Producto creado con éxito en el catálogo.',
      'success'
    );
    cerrarFormulario();
    await cargarProductos();
  } catch (err) {
    mostrarAviso(err.message, 'error');
  } finally {
    btnGuardar.disabled = false;
    btnGuardar.textContent = id ? 'Actualizar producto' : 'Guardar producto';
  }
}

// Eliminar producto con confirmación
async function eliminarProducto(id) {
  const prod = todosProductos.find((p) => p.id === id);
  const nombre = prod ? `"${prod.nombre}"` : 'este producto';

  const confirmar = window.confirm(`¿Estás seguro de que deseas eliminar permanentemente ${nombre} del catálogo?`);
  if (!confirmar) return;

  avisos.replaceChildren();

  try {
    const res = await fetch(`/admin/productos/${id}`, {
      method: 'DELETE',
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'No se pudo eliminar el producto');
    }

    mostrarAviso('Producto eliminado correctamente del sistema.', 'success');
    await cargarProductos();
  } catch (err) {
    mostrarAviso(err.message, 'error');
  }
}

// Delegación de eventos en la tabla
tablaProductos.addEventListener('click', (e) => {
  const btnEditar = e.target.closest('button[data-accion="editar"]');
  if (btnEditar) {
    const id = Number(btnEditar.dataset.id);
    const prod = todosProductos.find((p) => p.id === id);
    if (prod) abrirFormulario(prod);
    return;
  }

  const btnEliminar = e.target.closest('button[data-accion="eliminar"]');
  if (btnEliminar) {
    const id = Number(btnEliminar.dataset.id);
    eliminarProducto(id);
  }
});

btnNuevoProducto.addEventListener('click', () => abrirFormulario());
btnCerrarForm.addEventListener('click', cerrarFormulario);
btnCancelar.addEventListener('click', cerrarFormulario);
formProducto.addEventListener('submit', guardarProducto);

// Inicialización de la vista
document.addEventListener('DOMContentLoaded', async () => {
  sesionActual = await montarNavbar('admin-productos');
  if (!sesionActual) {
    window.location.href = LOGIN_URL;
    return;
  }

  if (sesionActual.rol !== 'administrador') {
    mostrarAviso('Acceso denegado: solo administradores tienen acceso a este módulo.', 'error');
    setTimeout(() => {
      window.location.href = '/index.html';
    }, 2000);
    return;
  }

  await cargarVendedores();
  await cargarProductos();
});

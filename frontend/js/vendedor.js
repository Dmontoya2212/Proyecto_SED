const avisos = document.getElementById('avisos');
const seccionFormulario = document.getElementById('seccion-formulario');
const formProducto = document.getElementById('form-producto');
const formTitulo = document.getElementById('form-titulo');
const tablaProductos = document.getElementById('tabla-productos');
const contenedorTabla = document.getElementById('contenedor-tabla');
const estadoVacio = document.getElementById('estado-vacio');

const inputId = document.getElementById('producto-id');
const inputImagenActualUrl = document.getElementById('imagen-actual-url');
const inputNombre = document.getElementById('nombre');
const selectCategoria = document.getElementById('categoria');
const inputPrecio = document.getElementById('precio');
const inputStock = document.getElementById('stock');
const inputDescripcion = document.getElementById('descripcion');

// Dropzone y previsualización de imágenes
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
const btnVacioNuevo = document.getElementById('btn-vacio-nuevo');

let misProductos = [];
let temporizadorAviso;
let objetoUrlTemporal = null;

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

  // Validación de tipo MIME
  const formatosValidos = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!formatosValidos.includes(archivo.type)) {
    marcarErrorDropzone('Solo se permiten imágenes válidas (JPG, PNG, WebP o GIF)');
    inputImagen.value = '';
    return;
  }

  // Validación de tamaño (máx 5MB)
  if (archivo.size > 5 * 1024 * 1024) {
    marcarErrorDropzone('El archivo supera el tamaño máximo permitido (5 MB)');
    inputImagen.value = '';
    return;
  }

  // Sincronizar archivo en input[type=file] si provino de Drag & Drop
  try {
    const dt = new DataTransfer();
    dt.items.add(archivo);
    inputImagen.files = dt.files;
  } catch (err) {
    // Si el navegador no permite modificar input.files directamente, se conserva en memoria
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
    formTitulo.textContent = `Editar producto #${producto.id}`;
    inputId.value = producto.id;
    inputNombre.value = producto.nombre || '';
    selectCategoria.value = producto.categoria || 'Consolas';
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
    formTitulo.textContent = 'Publicar nuevo producto';
    formProducto.reset();
    inputId.value = '';
    inputImagenActualUrl.value = '';
    selectCategoria.value = 'Consolas';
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

// Configuración de eventos para Drag & Drop (Dropzone)
if (dropzone) {
  // Click abre el explorador de archivos / Finder
  dropzone.addEventListener('click', (e) => {
    if (e.target !== inputImagen) {
      inputImagen.click();
    }
  });

  // Accesibilidad con teclado (Enter o Espacio)
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      inputImagen.click();
    }
  });

  // Eventos de arrastre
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

// Selección manual a través del explorador / Finder
inputImagen.addEventListener('change', () => {
  if (inputImagen.files && inputImagen.files.length > 0) {
    procesarArchivoSeleccionado(inputImagen.files[0]);
  }
});

// Botón para cambiar imagen
if (btnCambiarImagen) {
  btnCambiarImagen.addEventListener('click', () => {
    inputImagen.click();
  });
}

// Botón para quitar imagen
btnQuitarImagen.addEventListener('click', () => {
  inputImagen.value = '';
  inputImagenActualUrl.value = '';
  limpiarPrevisualizacion();
});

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

    // Celda acciones (Botones editar y eliminar)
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

  // Envío mediante multipart/form-data
  const formData = new FormData();
  formData.append('nombre', nombre);
  formData.append('categoria', categoria);
  formData.append('precio', precio);
  formData.append('stock', stock);
  formData.append('descripcion', descripcion);

  // Si seleccionó un archivo nuevo
  if (inputImagen.files && inputImagen.files[0]) {
    formData.append('imagen', inputImagen.files[0]);
  } else {
    // Si no seleccionó archivo, enviar el URL actual (o vacío si se quitó)
    formData.append('imagen_url', inputImagenActualUrl.value || '');
  }

  btnGuardar.disabled = true;
  btnGuardar.textContent = 'Guardando...';

  try {
    const url = id ? `/productos/${id}` : '/productos';
    const method = id ? 'PUT' : 'POST';

    // NOTA: No establecer Content-Type para que el navegador configure automáticamente multipart/form-data con boundary
    const res = await fetch(url, {
      method,
      body: formData,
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

// Eliminar un producto propio con confirmación
async function eliminarProducto(id) {
  const prod = misProductos.find((p) => p.id === id);
  const nombre = prod ? `"${prod.nombre}"` : 'este producto';

  const confirmar = window.confirm(`¿Estás seguro de que deseas eliminar permanentemente ${nombre} de tu inventario?`);
  if (!confirmar) return;

  avisos.replaceChildren();

  try {
    const res = await fetch(`/productos/${id}`, {
      method: 'DELETE',
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'No se pudo eliminar el producto');
    }

    mostrarAviso('Producto eliminado correctamente de tu inventario.', 'success');
    await cargarMisProductos();
  } catch (err) {
    mostrarAviso(err.message, 'error');
  }
}

// Delegación de eventos para la tabla (botones editar y eliminar)
tablaProductos.addEventListener('click', (e) => {
  const btnEditar = e.target.closest('button[data-accion="editar"]');
  if (btnEditar) {
    const id = Number(btnEditar.dataset.id);
    const producto = misProductos.find((p) => p.id === id);
    if (producto) {
      abrirFormulario(producto);
    }
    return;
  }

  const btnEliminar = e.target.closest('button[data-accion="eliminar"]');
  if (btnEliminar) {
    const id = Number(btnEliminar.dataset.id);
    eliminarProducto(id);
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

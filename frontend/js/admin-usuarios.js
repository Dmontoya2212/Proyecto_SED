const avisos = document.getElementById('avisos');
const tablaUsuarios = document.getElementById('tabla-usuarios');
const contenedorTabla = document.getElementById('contenedor-tabla');
const estadoVacio = document.getElementById('estado-vacio');

const buscador = document.getElementById('busqueda');
const chipsRoles = document.getElementById('chips-roles');
const contadorUsuarios = document.getElementById('contador-usuarios');

const metricaTotal = document.getElementById('metrica-total');
const metricaCompradores = document.getElementById('metrica-compradores');
const metricaVendedores = document.getElementById('metrica-vendedores');
const metricaAdmins = document.getElementById('metrica-admins');

let todosUsuarios = [];
let rolActivo = '';
let textoBusqueda = '';
let temporizadorAviso;
let sesionActual = null;

function mostrarAviso(texto, tipo = 'error') {
  clearTimeout(temporizadorAviso);
  avisos.replaceChildren(el('div', `alert alert-${tipo}`, texto));
  if (tipo === 'success') {
    temporizadorAviso = setTimeout(() => avisos.replaceChildren(), 4000);
  }
}

function actualizarMetricas() {
  const total = todosUsuarios.length;
  const compradores = todosUsuarios.filter((u) => u.rol === 'comprador').length;
  const vendedores = todosUsuarios.filter((u) => u.rol === 'vendedor').length;
  const admins = todosUsuarios.filter((u) => u.rol === 'administrador').length;

  metricaTotal.textContent = String(total);
  metricaCompradores.textContent = String(compradores);
  metricaVendedores.textContent = String(vendedores);
  metricaAdmins.textContent = String(admins);
}

function armarFiltrosRoles() {
  const roles = [
    { etiqueta: 'Todos', valor: '' },
    { etiqueta: 'Compradores', valor: 'comprador' },
    { etiqueta: 'Vendedores', valor: 'vendedor' },
    { etiqueta: 'Administradores', valor: 'administrador' },
  ];

  const botones = roles.map((r) => {
    const boton = el(
      'button',
      r.valor === rolActivo ? 'btn btn-sm' : 'btn btn-outline btn-sm',
      r.etiqueta
    );
    boton.type = 'button';
    boton.dataset.rol = r.valor;
    return boton;
  });

  chipsRoles.replaceChildren(...botones);
}

chipsRoles.addEventListener('click', (e) => {
  const boton = e.target.closest('button[data-rol]');
  if (!boton) return;
  rolActivo = boton.dataset.rol;
  armarFiltrosRoles();
  pintarTabla();
});

buscador.addEventListener('input', () => {
  textoBusqueda = buscador.value.trim().toLowerCase();
  pintarTabla();
});

function obtenerBadgeRol(rol) {
  let clase = 'badge-cyan';
  if (rol === 'vendedor') clase = 'badge-pink';
  if (rol === 'administrador') clase = 'badge-amber';
  return el('span', `badge ${clase}`, rol);
}

function formatearFecha(fechaStr) {
  if (!fechaStr) return '—';
  try {
    const f = new Date(fechaStr);
    return f.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch (e) {
    return fechaStr;
  }
}

function pintarTabla() {
  tablaUsuarios.replaceChildren();

  const filtrados = todosUsuarios.filter((u) => {
    const coincideRol = !rolActivo || u.rol === rolActivo;
    const busquedaLower = textoBusqueda;
    const coincideTexto =
      !busquedaLower ||
      (u.nombre && u.nombre.toLowerCase().includes(busquedaLower)) ||
      (u.email && u.email.toLowerCase().includes(busquedaLower)) ||
      (u.direccion && u.direccion.toLowerCase().includes(busquedaLower));

    return coincideRol && coincideTexto;
  });

  contadorUsuarios.textContent = `${filtrados.length} de ${todosUsuarios.length} cuentas`;

  if (filtrados.length === 0) {
    contenedorTabla.style.display = 'none';
    estadoVacio.style.display = 'block';
    return;
  }

  contenedorTabla.style.display = 'block';
  estadoVacio.style.display = 'none';

  filtrados.forEach((u) => {
    const fila = el('tr');
    const esPropiaCuenta = sesionActual && Number(sesionActual.id) === Number(u.id);

    // ID
    const celdaId = el('td', 'texto-suave', `#${u.id}`);

    // Usuario con avatar inicial
    const celdaUsuario = el('td');
    const contUsuario = el('div');
    contUsuario.style.display = 'flex';
    contUsuario.style.alignItems = 'center';
    contUsuario.style.gap = '10px';

    const avatar = el('div', '', (u.nombre || 'U').charAt(0).toUpperCase());
    avatar.style.width = '34px';
    avatar.style.height = '34px';
    avatar.style.borderRadius = '50%';
    avatar.style.background = u.rol === 'administrador' ? 'var(--amber)' : u.rol === 'vendedor' ? 'var(--pink)' : 'var(--cyan)';
    avatar.style.color = 'var(--bg)';
    avatar.style.fontWeight = '800';
    avatar.style.display = 'flex';
    avatar.style.alignItems = 'center';
    avatar.style.justifyContent = 'center';
    avatar.style.fontSize = '14px';

    const info = el('div');
    const nombre = el('strong', '', u.nombre);
    nombre.style.display = 'block';
    info.appendChild(nombre);
    if (esPropiaCuenta) {
      info.appendChild(el('small', '', '(Tu cuenta en sesión)'));
    }

    contUsuario.append(avatar, info);
    celdaUsuario.appendChild(contUsuario);

    // Correo
    const celdaEmail = el('td', '', u.email);

    // Dirección
    const celdaDir = el('td', 'texto-suave', u.direccion || 'Sin registrar');

    // Selector o Badge de Rol
    const celdaRol = el('td');
    if (esPropiaCuenta) {
      // Por seguridad, un admin no puede auto-degradarse en la vista
      celdaRol.appendChild(obtenerBadgeRol(u.rol));
    } else {
      const selectRol = document.createElement('select');
      selectRol.className = 'select-rol-usuario';
      selectRol.dataset.id = u.id;
      selectRol.dataset.rolActual = u.rol;
      selectRol.style.padding = '5px 10px';
      selectRol.style.background = 'var(--surface-2)';
      selectRol.style.border = '1px solid var(--border)';
      selectRol.style.borderRadius = 'var(--radius)';
      selectRol.style.fontSize = '13px';
      selectRol.style.fontWeight = '600';
      selectRol.style.color = u.rol === 'administrador' ? 'var(--amber)' : u.rol === 'vendedor' ? 'var(--pink)' : 'var(--cyan)';

      ['comprador', 'vendedor', 'administrador'].forEach((opc) => {
        const option = document.createElement('option');
        option.value = opc;
        option.textContent = opc.charAt(0).toUpperCase() + opc.slice(1);
        if (opc === u.rol) option.selected = true;
        selectRol.appendChild(option);
      });

      celdaRol.appendChild(selectRol);
    }

    // Fecha de registro
    const celdaFecha = el('td', 'texto-suave', formatearFecha(u.creado_en));

    // Acciones: Eliminar
    const celdaAcciones = el('td');
    celdaAcciones.style.textAlign = 'right';

    if (esPropiaCuenta) {
      const btnInactivo = el('button', 'btn btn-outline btn-sm', 'En sesión');
      btnInactivo.disabled = true;
      btnInactivo.title = 'No puedes eliminar tu propia cuenta mientras estás logueado';
      celdaAcciones.appendChild(btnInactivo);
    } else {
      const btnEliminar = el('button', 'btn btn-danger btn-sm', 'Eliminar');
      btnEliminar.type = 'button';
      btnEliminar.dataset.accion = 'eliminar';
      btnEliminar.dataset.id = u.id;
      celdaAcciones.appendChild(btnEliminar);
    }

    fila.append(celdaId, celdaUsuario, celdaEmail, celdaDir, celdaRol, celdaFecha, celdaAcciones);
    tablaUsuarios.appendChild(fila);
  });
}

// Cargar lista de usuarios desde la API
async function cargarUsuarios() {
  try {
    const res = await fetch('/admin/usuarios');
    if (res.status === 401) {
      window.location.href = LOGIN_URL;
      return;
    }
    if (res.status === 403) {
      mostrarAviso('Acceso denegado: solo administradores tienen acceso a este módulo.', 'error');
      return;
    }
    if (!res.ok) throw new Error('Error al cargar la lista de usuarios');

    todosUsuarios = await res.json();
    actualizarMetricas();
    armarFiltrosRoles();
    pintarTabla();
  } catch (err) {
    mostrarAviso(err.message, 'error');
  }
}

// Cambiar rol de un usuario
async function cambiarRolUsuario(id, nuevoRol, selectElement) {
  const u = todosUsuarios.find((x) => x.id === id);
  const nombre = u ? u.nombre : 'este usuario';
  const rolAnterior = selectElement.dataset.rolActual;

  const confirmar = window.confirm(
    `¿Deseas cambiar el rol de "${nombre}" de "${rolAnterior}" a "${nuevoRol}"?`
  );

  if (!confirmar) {
    selectElement.value = rolAnterior;
    return;
  }

  avisos.replaceChildren();
  selectElement.disabled = true;

  try {
    const res = await fetch(`/admin/usuarios/${id}/rol`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rol: nuevoRol }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'No se pudo actualizar el rol');
    }

    mostrarAviso(`Rol de "${nombre}" actualizado a "${nuevoRol}" correctamente.`, 'success');
    selectElement.dataset.rolActual = nuevoRol;
    if (u) u.rol = nuevoRol;
    actualizarMetricas();
    pintarTabla();
  } catch (err) {
    selectElement.value = rolAnterior;
    mostrarAviso(err.message, 'error');
  } finally {
    selectElement.disabled = false;
  }
}

// Eliminar un usuario
async function eliminarUsuario(id) {
  const u = todosUsuarios.find((x) => x.id === id);
  const nombre = u ? `"${u.nombre}" (${u.email})` : 'este usuario';

  const confirmar = window.confirm(
    `¿Estás seguro de que deseas eliminar permanentemente a ${nombre}?\n\nAdvertencia: Esta acción es irreversible.`
  );

  if (!confirmar) return;

  avisos.replaceChildren();

  try {
    const res = await fetch(`/admin/usuarios/${id}`, {
      method: 'DELETE',
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'No se pudo eliminar el usuario');
    }

    mostrarAviso(`Usuario ${nombre} eliminado correctamente.`, 'success');
    await cargarUsuarios();
  } catch (err) {
    mostrarAviso(err.message, 'error');
  }
}

// Eventos delegados en la tabla (cambio de rol y eliminación)
tablaUsuarios.addEventListener('change', (e) => {
  const select = e.target.closest('.select-rol-usuario');
  if (!select) return;
  const id = Number(select.dataset.id);
  const nuevoRol = select.value;
  cambiarRolUsuario(id, nuevoRol, select);
});

tablaUsuarios.addEventListener('click', (e) => {
  const btnEliminar = e.target.closest('button[data-accion="eliminar"]');
  if (btnEliminar) {
    const id = Number(btnEliminar.dataset.id);
    eliminarUsuario(id);
  }
});

// Inicialización de la vista
document.addEventListener('DOMContentLoaded', async () => {
  sesionActual = await montarNavbar('admin-usuarios');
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

  await cargarUsuarios();
});

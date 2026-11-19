const form = document.getElementById('form-registro');
const avisos = document.getElementById('avisos');
const enviar = document.getElementById('enviar');

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mostrar(texto, tipo) {
  avisos.replaceChildren(el('div', `alert alert-${tipo}`, texto));
}

// Validación de comodidad: el servidor vuelve a validar todo
function validar(datos) {
  if (!datos.nombre) return 'Escribe tu nombre.';
  if (!EMAIL_VALIDO.test(datos.email)) return 'Escribe un correo válido.';
  if (datos.password.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
  if (!['comprador', 'vendedor'].includes(datos.rol)) return 'Elige un rol válido.';
  return '';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  avisos.replaceChildren();

  const datos = {
    nombre: form.nombre.value.trim(),
    email: form.email.value.trim(),
    password: form.password.value,
    rol: form.rol.value,
  };
  const direccion = form.direccion.value.trim();
  if (direccion) datos.direccion = direccion;

  const problema = validar(datos);
  if (problema) {
    mostrar(problema, 'error');
    return;
  }

  enviar.disabled = true;
  try {
    const res = await fetch('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    });
    const respuesta = await res.json().catch(() => ({}));
    if (!res.ok) {
      mostrar(respuesta.error || 'No se pudo crear la cuenta.', 'error');
      enviar.disabled = false;
      return;
    }
    mostrar('Cuenta creada. Te llevamos a iniciar sesión...', 'success');
    setTimeout(() => { window.location.href = LOGIN_URL; }, 1200);
  } catch (err) {
    mostrar('No se pudo conectar con el servidor.', 'error');
    enviar.disabled = false;
  }
});

montarNavbar('registro').then((usuario) => {
  if (usuario) window.location.href = '/index.html';
});
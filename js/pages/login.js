import { mountLayout } from '../layout.js';
import { login, getSession } from '../auth.js';
import { url } from '../config.js';

mountLayout({ active: 'login' });

const form = document.getElementById('login-form');
const email = document.getElementById('email');
const password = document.getElementById('password');
const errorBox = document.getElementById('login-error');
const submit = form.querySelector('[type="submit"]');

/** Destino luego del login: el parámetro ?next (si es una ruta interna) o el inicio. */
function destination(role) {
  const next = new URLSearchParams(window.location.search).get('next');
  if (next && next.startsWith('/') && !next.startsWith('//')) return next;
  return role === 'admin' ? url('pages/admin.html') : url('index.html');
}

// Si ya hay sesión iniciada, no tiene sentido mostrar el login.
const session = getSession();
if (session) window.location.replace(destination(session.role));

// Botones de "credenciales demo" para que cualquier visitante pueda probar la app.
document.querySelectorAll('[data-demo-email]').forEach((button) =>
  button.addEventListener('click', () => {
    email.value = button.dataset.demoEmail;
    password.value = button.dataset.demoPassword;
    form.requestSubmit();
  }),
);

document.getElementById('toggle-password').addEventListener('click', (event) => {
  const visible = password.type === 'text';
  password.type = visible ? 'password' : 'text';
  event.currentTarget.innerHTML = `<i class="bi bi-eye${visible ? '' : '-slash'}"></i>`;
  event.currentTarget.setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña');
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.hidden = true;
  form.classList.add('was-validated');
  if (!form.checkValidity()) return;

  submit.disabled = true;
  submit.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Ingresando…';

  try {
    const user = await login(email.value, password.value);
    window.location.href = destination(user.role);
  } catch (error) {
    errorBox.textContent = error.message.startsWith('La API')
      ? 'No pudimos conectar con el servidor. Intentá nuevamente.'
      : error.message;
    errorBox.hidden = false;
    submit.disabled = false;
    submit.textContent = 'Ingresar';
  }
});

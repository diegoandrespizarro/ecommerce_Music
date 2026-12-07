import { mountLayout } from '../layout.js';
import { contactApi } from '../api.js';
import { alertError } from '../utils.js';

mountLayout({ active: 'contact' });

const form = document.getElementById('contact-form');
const submit = form.querySelector('[type="submit"]');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  form.classList.add('was-validated');
  if (!form.checkValidity()) return;

  const data = Object.fromEntries(new FormData(form));
  const message = {
    name: data.name.trim(),
    email: data.email.trim(),
    affair: data.affair.trim(),
    Comment: data.comment.trim(),
  };

  submit.disabled = true;
  submit.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Enviando…';

  try {
    await contactApi.send(message);
    await window.Swal.fire({
      icon: 'success',
      title: '¡Consulta enviada!',
      text: `Gracias, ${message.name}. Te responderemos a ${message.email} a la brevedad.`,
      confirmButtonColor: '#111',
    });
    form.reset();
    form.classList.remove('was-validated');
  } catch (error) {
    alertError('No pudimos enviar tu consulta. Intentá nuevamente en unos minutos.');
    console.error(error);
  } finally {
    submit.disabled = false;
    submit.textContent = 'Enviar consulta';
  }
});

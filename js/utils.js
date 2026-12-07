// Utilidades compartidas.

/** Escapa texto para insertarlo de forma segura dentro de HTML. */
export function escapeHTML(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const priceFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

export const formatPrice = (value) => priceFormatter.format(Number(value) || 0);

/** Pasa a minúsculas y quita acentos para hacer búsquedas tolerantes. */
export const normalize = (text) =>
  String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export function debounce(fn, wait = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

/** Imagen de respaldo cuando una URL de producto no carga. */
export const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#f1f1f1"/>
      <g fill="none" stroke="#bdbdbd" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
        <path d="M170 190V110l80-15v80"/><circle cx="155" cy="190" r="18"/><circle cx="235" cy="175" r="18"/>
      </g>
    </svg>`,
  );

/** Reemplaza las imágenes rotas por la imagen de respaldo (delegado a todo el documento). */
export function enableImageFallback(root = document) {
  root.addEventListener(
    'error',
    (event) => {
      const img = event.target;
      if (img instanceof HTMLImageElement && img.dataset.fallback !== 'done') {
        img.dataset.fallback = 'done';
        img.src = FALLBACK_IMAGE;
      }
    },
    true,
  );
}

// ---- Notificaciones (SweetAlert2 se carga como script global) ----

const toastMixin = () =>
  window.Swal.mixin({
    toast: true,
    position: 'bottom-end',
    showConfirmButton: false,
    timer: 2200,
    timerProgressBar: true,
  });

export function toast(title, icon = 'success') {
  return toastMixin().fire({ icon, title });
}

export function alertError(text, title = 'Algo salió mal') {
  return window.Swal.fire({ icon: 'error', title, text, confirmButtonColor: '#111' });
}

export async function confirmDialog({ title, text, confirmText = 'Confirmar', danger = false }) {
  const { isConfirmed } = await window.Swal.fire({
    title,
    text,
    icon: danger ? 'warning' : 'question',
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: 'Cancelar',
    confirmButtonColor: danger ? '#c1121f' : '#111',
    reverseButtons: true,
  });
  return isConfirmed;
}

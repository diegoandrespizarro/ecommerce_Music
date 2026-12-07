// Configuración global de la app.

/** URL raíz del sitio, calculada a partir de la ubicación de este archivo (js/config.js). */
export const ROOT = new URL('../', import.meta.url);

/** Devuelve una URL absoluta a partir de una ruta relativa a la raíz del sitio. */
export const url = (path = '') => new URL(path, ROOT).href;

export const API = {
  products: 'https://6668e555f53957909ff96e69.mockapi.io/api/Products',
  users: 'https://6678a3bf0bd45250561f5768.mockapi.io/EcommerceTheMusicHouse/login',
  contact: 'https://667dcfda297972455f66640c.mockapi.io/api/FormulariodeContacto',
};

export const STORE = {
  name: 'The Music House',
  phone: '11 3984 9613',
  hours: ['Lunes a viernes · 9:00 a 18:30 hs', 'Sábados · 10:00 a 14:00 hs'],
  promo: '3 cuotas sin interés · 6, 9 y 12 cuotas fijas · Envío gratis a todo el país',
};

export const TEAM = [
  { name: 'Diego Pizarro', role: 'Desarrollador', github: 'diegoandrespizarro' },
  { name: 'Ramiro Sorroza', role: 'Technical Reference', github: 'RamiSorroza' },
  { name: 'Johana Ale', role: 'Scrum Master', github: 'JohanaAle' },
];

export const STORAGE_KEYS = {
  cart: 'tmh:cart',
  session: 'tmh:session',
};

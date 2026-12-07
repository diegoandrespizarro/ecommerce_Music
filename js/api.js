// Capa de acceso a la API (MockAPI).
import { API } from './config.js';

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`La API respondió ${response.status} ${response.statusText}`.trim());
  }
  return response.json();
}

/**
 * Convierte un producto crudo de la API al formato que usa la app.
 * Devuelve null si el producto no tiene datos mínimos válidos.
 */
export function normalizeProduct(raw) {
  const price = Number.parseFloat(raw.precio);
  const stock = Number.parseInt(raw.stock, 10);
  const title = String(raw.title ?? '').trim();
  if (!title || Number.isNaN(price) || Number.isNaN(stock)) return null;

  const rawCategory = String(raw.categoria ?? '').trim();
  const category = rawCategory ? rawCategory[0].toUpperCase() + rawCategory.slice(1) : 'Otros';

  return {
    id: String(raw.id),
    title,
    category,
    description: String(raw.descripcion ?? '').trim(),
    price,
    stock: Math.max(stock, 0),
    image: String(raw.imageUrl ?? '').trim(),
    source: 'api',
  };
}

/** Convierte un producto de la app al formato que espera la API. */
const toApi = (product) => ({
  title: product.title,
  categoria: product.category,
  descripcion: product.description,
  precio: product.price,
  stock: product.stock,
  imageUrl: product.image,
});

export const productsApi = {
  async list() {
    const data = await request(API.products);
    return data.map(normalizeProduct).filter(Boolean);
  },
  async get(id) {
    return normalizeProduct(await request(`${API.products}/${id}`));
  },
  create(product) {
    return request(API.products, { method: 'POST', body: JSON.stringify(toApi(product)) });
  },
  update(id, product) {
    return request(`${API.products}/${id}`, { method: 'PUT', body: JSON.stringify(toApi(product)) });
  },
  updateStock(id, stock) {
    return request(`${API.products}/${id}`, { method: 'PUT', body: JSON.stringify({ stock }) });
  },
  remove(id) {
    return request(`${API.products}/${id}`, { method: 'DELETE' });
  },
};

export const usersApi = {
  list: () => request(API.users),
};

export const contactApi = {
  send: (message) => request(API.contact, { method: 'POST', body: JSON.stringify(message) }),
};

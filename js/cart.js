// Estado del carrito, persistido en localStorage y sincronizado entre pestañas.
import { STORAGE_KEYS } from './config.js';

const listeners = new Set();

function read() {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEYS.cart));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

let items = read();

function commit(next) {
  items = next;
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(items));
  listeners.forEach((fn) => fn(items));
}

// Si el carrito cambia en otra pestaña, actualizamos esta.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEYS.cart) {
    items = read();
    listeners.forEach((fn) => fn(items));
  }
});

// Limpieza de las claves que usaba la versión anterior del proyecto.
['productosEnCarrito', 'carritoCantidad', 'newProduct', 'users', 'roll'].forEach((key) =>
  localStorage.removeItem(key),
);

export const cart = {
  get items() {
    return items;
  },

  get count() {
    return items.reduce((sum, item) => sum + item.qty, 0);
  },

  get total() {
    return items.reduce((sum, item) => sum + item.price * item.qty, 0);
  },

  quantityOf(id) {
    return items.find((item) => item.id === id)?.qty ?? 0;
  },

  /**
   * Agrega una unidad del producto. Devuelve false si no hay stock suficiente.
   */
  add(product) {
    const current = this.quantityOf(product.id);
    if (current >= product.stock) return false;

    if (current === 0) {
      const { id, title, price, image, stock, source, category } = product;
      commit([...items, { id, title, price, image, stock, source, category, qty: 1 }]);
    } else {
      commit(items.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1, stock: product.stock } : item)));
    }
    return true;
  },

  /** Cambia la cantidad respetando el stock. Devuelve false si se pidió más que el stock disponible. */
  setQty(id, qty) {
    const item = items.find((i) => i.id === id);
    if (!item) return false;
    if (qty <= 0) {
      this.remove(id);
      return true;
    }
    const allowed = Math.min(qty, item.stock);
    commit(items.map((i) => (i.id === id ? { ...i, qty: allowed } : i)));
    return allowed === qty;
  },

  remove(id) {
    commit(items.filter((item) => item.id !== id));
  },

  clear() {
    commit([]);
  },

  /** Ejecuta fn cada vez que cambia el carrito (y una vez al suscribirse). Devuelve la función para desuscribirse. */
  subscribe(fn) {
    listeners.add(fn);
    fn(items);
    return () => listeners.delete(fn);
  },
};

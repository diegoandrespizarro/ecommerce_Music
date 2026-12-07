// Sesión de usuario (simulada en el cliente con MockAPI + localStorage).
import { STORAGE_KEYS, url } from './config.js';
import { usersApi } from './api.js';

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.session));
  } catch {
    return null;
  }
}

export const isAdmin = () => getSession()?.role === 'admin';

/**
 * Valida las credenciales contra la API de usuarios.
 * Lanza un Error con un mensaje apto para mostrar al usuario si fallan.
 */
export async function login(email, password) {
  const users = await usersApi.list();
  const user = users.find((u) => u.email?.toLowerCase() === email.trim().toLowerCase());

  if (!user || user.password !== password) {
    throw new Error('Correo o contraseña incorrectos.');
  }

  const session = {
    name: user.name,
    email: user.email,
    role: user.roll === 'admin' ? 'admin' : 'user',
  };
  localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
  return session;
}

export function logout() {
  localStorage.removeItem(STORAGE_KEYS.session);
  window.location.href = url('index.html');
}

/** Redirige al login si el usuario actual no es administrador. */
export function requireAdmin() {
  if (isAdmin()) return true;
  const next = encodeURIComponent(window.location.pathname);
  window.location.replace(url(`pages/login.html?next=${next}`));
  return false;
}

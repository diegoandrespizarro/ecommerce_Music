// Header, carrito lateral y footer compartidos por todas las páginas.
import { STORE, TEAM, url } from './config.js';
import { cart } from './cart.js';
import { getSession, logout } from './auth.js';
import { escapeHTML, formatPrice, enableImageFallback, toast } from './utils.js';

const NAV_LINKS = [
  { id: 'home', label: 'Inicio', href: 'index.html' },
  { id: 'products', label: 'Productos', href: 'index.html#productos' },
  { id: 'about', label: 'Nosotros', href: 'index.html#nosotros' },
  { id: 'contact', label: 'Contacto', href: 'pages/contact.html' },
];

function accountMenu(session) {
  if (!session) {
    return `
      <a class="nav-icon-btn" href="${url('pages/login.html')}" aria-label="Ingresar">
        <i class="bi bi-person"></i><span class="d-none d-md-inline">Ingresar</span>
      </a>`;
  }
  const adminItem =
    session.role === 'admin'
      ? `<li><a class="dropdown-item" href="${url('pages/admin.html')}"><i class="bi bi-speedometer2 me-2"></i>Panel de administración</a></li>`
      : '';
  return `
    <div class="dropdown">
      <button class="nav-icon-btn dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
        <i class="bi bi-person-check"></i><span class="d-none d-md-inline">${escapeHTML(session.name)}</span>
      </button>
      <ul class="dropdown-menu dropdown-menu-end shadow-sm">
        <li><span class="dropdown-item-text small text-muted">${escapeHTML(session.email)}</span></li>
        ${adminItem}
        <li><hr class="dropdown-divider"></li>
        <li><button class="dropdown-item" data-action="logout"><i class="bi bi-box-arrow-right me-2"></i>Cerrar sesión</button></li>
      </ul>
    </div>`;
}

function headerTemplate(active) {
  const session = getSession();
  const links = [...NAV_LINKS];
  if (session?.role === 'admin') links.push({ id: 'admin', label: 'Admin', href: 'pages/admin.html' });

  return `
    <div class="topbar"><div class="container">${escapeHTML(STORE.promo)}</div></div>
    <nav class="navbar navbar-expand-lg site-nav sticky-top" aria-label="Navegación principal">
      <div class="container">
        <a class="navbar-brand brand" href="${url('index.html')}">
          <img src="${url('assets/img/logo-icon.png')}" alt="" width="40" height="34">
          <span>The Music House</span>
        </a>

        <div class="nav-actions order-lg-3">
          ${accountMenu(session)}
          <button class="nav-icon-btn cart-btn" type="button" data-bs-toggle="offcanvas" data-bs-target="#cartDrawer" aria-controls="cartDrawer" aria-label="Abrir carrito">
            <i class="bi bi-bag"></i>
            <span class="cart-badge" data-cart-count hidden>0</span>
          </button>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Abrir menú">
            <i class="bi bi-list"></i>
          </button>
        </div>

        <div class="collapse navbar-collapse order-lg-2" id="mainNav">
          <ul class="navbar-nav mx-auto">
            ${links
              .map(
                (link) => `
              <li class="nav-item">
                <a class="nav-link ${link.id === active ? 'active' : ''}" ${link.id === active ? 'aria-current="page"' : ''} href="${url(link.href)}">${link.label}</a>
              </li>`,
              )
              .join('')}
          </ul>
        </div>
      </div>
    </nav>

    <aside class="offcanvas offcanvas-end cart-drawer" tabindex="-1" id="cartDrawer" aria-labelledby="cartDrawerTitle">
      <div class="offcanvas-header">
        <h2 class="offcanvas-title h5" id="cartDrawerTitle">Tu carrito</h2>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar"></button>
      </div>
      <div class="offcanvas-body" data-cart-list></div>
      <div class="cart-drawer-footer" data-cart-footer>
        <div class="d-flex justify-content-between align-items-baseline mb-3">
          <span class="text-muted">Total</span>
          <strong class="fs-4" data-cart-total>$ 0</strong>
        </div>
        <a class="btn btn-dark w-100 mb-2" href="${url('pages/cart.html')}">Finalizar compra</a>
        <button class="btn btn-link w-100 text-muted" data-action="clear-cart">Vaciar carrito</button>
      </div>
    </aside>`;
}

function footerTemplate() {
  const year = new Date().getFullYear();
  return `
    <footer class="site-footer">
      <div class="container">
        <div class="row g-5">
          <div class="col-lg-4">
            <a class="brand brand--light mb-3" href="${url('index.html')}">
              <img src="${url('assets/img/logo-icon.png')}" alt="" width="40" height="34">
              <span>The Music House</span>
            </a>
            <p class="text-white-50 small mb-0">
              Instrumentos musicales y equipamiento de audio para músicos de todos los niveles.
            </p>
          </div>
          <div class="col-6 col-lg-2">
            <h3 class="footer-title">Tienda</h3>
            <ul class="footer-links">
              <li><a href="${url('index.html#productos')}">Productos</a></li>
              <li><a href="${url('index.html#nosotros')}">Nosotros</a></li>
              <li><a href="${url('pages/contact.html')}">Contacto</a></li>
              <li><a href="${url('pages/cart.html')}">Carrito</a></li>
            </ul>
          </div>
          <div class="col-6 col-lg-3">
            <h3 class="footer-title">Atención</h3>
            <ul class="footer-links">
              ${STORE.hours.map((h) => `<li>${escapeHTML(h)}</li>`).join('')}
              <li><i class="bi bi-whatsapp me-1"></i>${escapeHTML(STORE.phone)}</li>
            </ul>
          </div>
          <div class="col-lg-3">
            <h3 class="footer-title">Desarrollado por</h3>
            <ul class="footer-links">
              ${TEAM.map(
                (member) => `
                <li>
                  <a href="https://github.com/${member.github}" target="_blank" rel="noopener noreferrer">
                    <i class="bi bi-github me-1"></i>${escapeHTML(member.name)}
                  </a>
                  <span class="text-white-50 small"> · ${escapeHTML(member.role)}</span>
                </li>`,
              ).join('')}
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} The Music House</span>
          <span>Proyecto académico · Desarrollo Full Stack · Tienda ficticia</span>
        </div>
      </div>
    </footer>`;
}

function cartItemTemplate(item) {
  const atMax = item.qty >= item.stock;
  return `
    <article class="cart-item">
      <img src="${escapeHTML(item.image)}" alt="" class="cart-item__img" loading="lazy">
      <div class="cart-item__info">
        <h3 class="cart-item__title">${escapeHTML(item.title)}</h3>
        <span class="cart-item__price">${formatPrice(item.price)}</span>
        <div class="qty-control" role="group" aria-label="Cantidad">
          <button data-action="dec" data-id="${escapeHTML(item.id)}" aria-label="Restar uno"><i class="bi bi-dash"></i></button>
          <span>${item.qty}</span>
          <button data-action="inc" data-id="${escapeHTML(item.id)}" aria-label="Sumar uno" ${atMax ? 'disabled title="Stock máximo alcanzado"' : ''}><i class="bi bi-plus"></i></button>
        </div>
      </div>
      <button class="cart-item__remove" data-action="remove" data-id="${escapeHTML(item.id)}" aria-label="Quitar ${escapeHTML(item.title)}">
        <i class="bi bi-trash3"></i>
      </button>
    </article>`;
}

function renderCart(items) {
  const count = items.reduce((sum, item) => sum + item.qty, 0);

  document.querySelectorAll('[data-cart-count]').forEach((badge) => {
    badge.textContent = count;
    badge.hidden = count === 0;
  });

  const list = document.querySelector('[data-cart-list]');
  const footer = document.querySelector('[data-cart-footer]');
  if (!list) return;

  if (items.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <i class="bi bi-bag"></i>
        <p>Tu carrito está vacío.</p>
        <a class="btn btn-outline-dark btn-sm" href="${url('index.html#productos')}" data-bs-dismiss="offcanvas">Ver productos</a>
      </div>`;
    footer.hidden = true;
    return;
  }

  list.innerHTML = items.map(cartItemTemplate).join('');
  footer.hidden = false;
  footer.querySelector('[data-cart-total]').textContent = formatPrice(cart.total);
}

/** Acciones del carrito compartidas entre el drawer y la página de carrito. */
export function handleCartAction(action, id) {
  const item = cart.items.find((i) => i.id === id);
  switch (action) {
    case 'inc':
      if (item && !cart.setQty(id, item.qty + 1)) toast('No hay más stock disponible', 'warning');
      break;
    case 'dec':
      if (item) cart.setQty(id, item.qty - 1);
      break;
    case 'remove':
      cart.remove(id);
      break;
    case 'clear-cart':
      cart.clear();
      break;
    default:
      return false;
  }
  return true;
}

/**
 * Monta el header y el footer en los contenedores #app-header y #app-footer.
 * @param {{ active?: string }} options link activo del menú
 */
export function mountLayout({ active } = {}) {
  const header = document.getElementById('app-header');
  const footer = document.getElementById('app-footer');
  if (header) header.outerHTML = headerTemplate(active);
  if (footer) footer.outerHTML = footerTemplate();

  enableImageFallback();
  cart.subscribe(renderCart);

  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const { action, id } = target.dataset;
    if (action === 'logout') return logout();
    if (target.closest('#cartDrawer')) handleCartAction(action, id);
  });

  // Cerrar el menú mobile al navegar a un ancla de la misma página.
  document.querySelectorAll('#mainNav .nav-link').forEach((link) =>
    link.addEventListener('click', () => {
      const menu = document.getElementById('mainNav');
      if (menu.classList.contains('show')) window.bootstrap?.Collapse.getOrCreateInstance(menu).hide();
    }),
  );
}

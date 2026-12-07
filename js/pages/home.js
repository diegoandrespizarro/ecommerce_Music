import { mountLayout } from '../layout.js';
import { loadCatalog } from '../catalog.js';
import { cart } from '../cart.js';
import { escapeHTML, formatPrice, normalize, debounce, toast } from '../utils.js';

mountLayout({ active: 'home' });
initHero();
initCatalog();

// ---------------------------------------------------------------------------
// Carrusel principal
// ---------------------------------------------------------------------------
function initHero() {
  const carousel = document.querySelector('.hero');
  if (!carousel) return;

  const list = carousel.querySelector('.hero__list');
  const progress = carousel.querySelector('.hero__progress');
  const TRANSITION_MS = 3000;
  const AUTOPLAY_MS = 7000;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let transitionTimer;
  let autoplayTimer;

  function restartProgress() {
    progress.style.animation = 'none';
    void progress.offsetHeight; // fuerza reflow para reiniciar la animación
    progress.style.animation = '';
  }

  function scheduleNext() {
    clearTimeout(autoplayTimer);
    if (!reduceMotion) autoplayTimer = setTimeout(() => show('next'), AUTOPLAY_MS);
  }

  function show(direction) {
    const items = list.querySelectorAll('.hero__item');
    if (direction === 'next') list.appendChild(items[0]);
    else list.prepend(items[items.length - 1]);

    carousel.classList.remove('next', 'prev');
    carousel.classList.add(direction);
    clearTimeout(transitionTimer);
    transitionTimer = setTimeout(() => carousel.classList.remove('next', 'prev'), TRANSITION_MS);

    restartProgress();
    scheduleNext();
  }

  carousel.querySelector('[data-hero="next"]').addEventListener('click', () => show('next'));
  carousel.querySelector('[data-hero="prev"]').addEventListener('click', () => show('prev'));

  // Pausa el autoplay cuando la pestaña no está visible.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTimeout(autoplayTimer);
    else scheduleNext();
  });

  scheduleNext();
}

// ---------------------------------------------------------------------------
// Catálogo de productos
// ---------------------------------------------------------------------------
async function initCatalog() {
  const grid = document.getElementById('product-grid');
  const chips = document.getElementById('category-chips');
  const search = document.getElementById('product-search');
  const sort = document.getElementById('product-sort');
  const counter = document.getElementById('product-count');
  const notice = document.getElementById('catalog-notice');

  const state = { products: [], query: '', category: 'Todos', sort: 'featured' };

  const { products, error } = await loadCatalog();
  state.products = products;
  if (error) notice.hidden = false;

  const categories = ['Todos', ...new Set(products.map((p) => p.category))];
  chips.innerHTML = categories
    .map(
      (category) => `
      <button class="chip ${category === state.category ? 'is-active' : ''}" data-category="${escapeHTML(category)}" aria-pressed="${category === state.category}">
        ${escapeHTML(category)}
      </button>`,
    )
    .join('');

  function visibleProducts() {
    const query = normalize(state.query);
    const filtered = state.products.filter((product) => {
      const matchesCategory = state.category === 'Todos' || product.category === state.category;
      const matchesQuery =
        !query || normalize(`${product.title} ${product.category} ${product.description}`).includes(query);
      return matchesCategory && matchesQuery;
    });

    const sorters = {
      featured: () => 0,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      name: (a, b) => a.title.localeCompare(b.title, 'es'),
    };
    return filtered.sort(sorters[state.sort]);
  }

  function render() {
    const list = visibleProducts();
    counter.textContent = `${list.length} ${list.length === 1 ? 'producto' : 'productos'}`;

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="empty-state">
            <i class="bi bi-search"></i>
            <p>No encontramos productos con esos filtros.</p>
            <button class="btn btn-outline-dark btn-sm" data-reset-filters>Limpiar filtros</button>
          </div>
        </div>`;
      return;
    }
    grid.innerHTML = list.map(productCard).join('');
  }

  function productCard(product) {
    const inCart = cart.quantityOf(product.id);
    const available = product.stock - inCart;
    const soldOut = product.stock === 0;

    let stockLabel = `<span class="stock stock--ok">En stock</span>`;
    if (soldOut) stockLabel = `<span class="stock stock--out">Sin stock</span>`;
    else if (product.stock <= 3) stockLabel = `<span class="stock stock--low">¡Últimas ${product.stock}!</span>`;

    return `
      <div class="col-sm-6 col-lg-4 col-xl-3">
        <article class="product-card ${soldOut ? 'is-sold-out' : ''}">
          <div class="product-card__media">
            <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.title)}" loading="lazy">
            <span class="product-card__tag">${escapeHTML(product.category)}</span>
          </div>
          <div class="product-card__body">
            <h3 class="product-card__title">${escapeHTML(product.title)}</h3>
            <p class="product-card__desc">${escapeHTML(product.description) || '&nbsp;'}</p>
            <div class="product-card__meta">
              <span class="product-card__price">${formatPrice(product.price)}</span>
              ${stockLabel}
            </div>
            <button class="btn btn-dark w-100" data-add="${escapeHTML(product.id)}" ${soldOut || available <= 0 ? 'disabled' : ''}>
              ${soldOut ? 'Sin stock' : available <= 0 ? 'Máximo en el carrito' : '<i class="bi bi-bag-plus me-1"></i> Agregar al carrito'}
            </button>
          </div>
        </article>
      </div>`;
  }

  // ---- Eventos ----
  chips.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-category]');
    if (!chip) return;
    state.category = chip.dataset.category;
    chips.querySelectorAll('.chip').forEach((c) => {
      const active = c === chip;
      c.classList.toggle('is-active', active);
      c.setAttribute('aria-pressed', active);
    });
    render();
  });

  search.addEventListener('input', debounce(() => {
    state.query = search.value;
    render();
  }, 200));

  sort.addEventListener('change', () => {
    state.sort = sort.value;
    render();
  });

  grid.addEventListener('click', (event) => {
    if (event.target.closest('[data-reset-filters]')) {
      state.query = '';
      search.value = '';
      chips.querySelector('[data-category="Todos"]').click();
      return;
    }

    const button = event.target.closest('[data-add]');
    if (!button) return;
    const product = state.products.find((p) => p.id === button.dataset.add);
    if (product && cart.add(product)) toast(`${product.title} agregado al carrito`);
    else toast('No hay más stock disponible', 'warning');
  });

  // Re-render cuando cambia el carrito para actualizar los botones de stock.
  cart.subscribe(render);
}

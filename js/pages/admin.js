import { requireAdmin } from '../auth.js';
import { mountLayout } from '../layout.js';
import { productsApi } from '../api.js';
import { escapeHTML, formatPrice, toast, alertError, confirmDialog } from '../utils.js';

if (requireAdmin()) {
  mountLayout({ active: 'admin' });
  initAdmin();
}

function initAdmin() {
  const tbody = document.getElementById('admin-table-body');
  const stats = document.getElementById('admin-stats');
  const search = document.getElementById('admin-search');
  const modalEl = document.getElementById('product-modal');
  const modal = new window.bootstrap.Modal(modalEl);
  const form = document.getElementById('product-form');
  const modalTitle = document.getElementById('product-modal-title');
  const submit = form.querySelector('[type="submit"]');
  const fields = form.elements;
  const preview = document.getElementById('image-preview');

  let products = [];

  async function load() {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-5"><span class="spinner-border spinner-border-sm me-2"></span>Cargando productos…</td></tr>`;
    try {
      products = await productsApi.list();
      render();
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-5 text-danger">No se pudieron cargar los productos de la API.</td></tr>`;
      console.error(error);
    }
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const list = products.filter((p) => `${p.title} ${p.category}`.toLowerCase().includes(query));

    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    const stockValue = products.reduce((sum, p) => sum + p.stock * p.price, 0);
    const lowStock = products.filter((p) => p.stock <= 3).length;
    stats.innerHTML = [
      ['Productos', products.length, 'bi-box-seam'],
      ['Unidades en stock', totalStock, 'bi-stack'],
      ['Valor del inventario', formatPrice(stockValue), 'bi-cash-stack'],
      ['Stock bajo (≤ 3)', lowStock, 'bi-exclamation-triangle'],
    ]
      .map(
        ([label, value, icon]) => `
        <div class="col-6 col-lg-3">
          <div class="stat-card">
            <i class="bi ${icon}"></i>
            <span class="stat-card__value">${value}</span>
            <span class="stat-card__label">${label}</span>
          </div>
        </div>`,
      )
      .join('');

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-5 text-muted">${products.length ? 'Ningún producto coincide con la búsqueda.' : 'Todavía no hay productos. ¡Creá el primero!'}</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map(
        (p) => `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-3">
              <img src="${escapeHTML(p.image)}" alt="" class="admin-thumb" loading="lazy">
              <div>
                <div class="fw-semibold">${escapeHTML(p.title)}</div>
                <div class="small text-muted text-truncate admin-desc">${escapeHTML(p.description) || '—'}</div>
              </div>
            </div>
          </td>
          <td><span class="badge text-bg-light border">${escapeHTML(p.category)}</span></td>
          <td class="text-end">${formatPrice(p.price)}</td>
          <td class="text-center"><span class="badge ${p.stock === 0 ? 'text-bg-danger' : p.stock <= 3 ? 'text-bg-warning' : 'text-bg-success'}">${p.stock}</span></td>
          <td class="text-muted small">#${escapeHTML(p.id)}</td>
          <td class="text-end text-nowrap">
            <button class="btn btn-sm btn-outline-dark" data-edit="${escapeHTML(p.id)}" aria-label="Editar ${escapeHTML(p.title)}"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger" data-delete="${escapeHTML(p.id)}" aria-label="Eliminar ${escapeHTML(p.title)}"><i class="bi bi-trash3"></i></button>
          </td>
        </tr>`,
      )
      .join('');
  }

  function openForm(product = null) {
    form.reset();
    form.classList.remove('was-validated');
    form.dataset.id = product?.id ?? '';
    modalTitle.textContent = product ? 'Editar producto' : 'Nuevo producto';
    submit.textContent = product ? 'Guardar cambios' : 'Crear producto';

    if (product) {
      fields.title.value = product.title;
      fields.category.value = product.category;
      fields.price.value = product.price;
      fields.stock.value = product.stock;
      fields.image.value = product.image;
      fields.description.value = product.description;
    }
    updatePreview();
    modal.show();
  }

  function updatePreview() {
    const src = fields.image.value.trim();
    preview.hidden = !src;
    if (src) preview.src = src;
  }

  // ---- Eventos ----
  document.getElementById('new-product-btn').addEventListener('click', () => openForm());
  search.addEventListener('input', render);
  fields.image.addEventListener('change', updatePreview);

  tbody.addEventListener('click', async (event) => {
    const editBtn = event.target.closest('[data-edit]');
    const deleteBtn = event.target.closest('[data-delete]');

    if (editBtn) {
      openForm(products.find((p) => p.id === editBtn.dataset.edit));
    }

    if (deleteBtn) {
      const product = products.find((p) => p.id === deleteBtn.dataset.delete);
      const confirmed = await confirmDialog({
        title: `¿Eliminar "${product.title}"?`,
        text: 'Esta acción no se puede deshacer.',
        confirmText: 'Sí, eliminar',
        danger: true,
      });
      if (!confirmed) return;
      try {
        await productsApi.remove(product.id);
        products = products.filter((p) => p.id !== product.id);
        render();
        toast('Producto eliminado');
      } catch (error) {
        alertError(error.message);
      }
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    form.classList.add('was-validated');
    if (!form.checkValidity()) return;

    const product = {
      title: fields.title.value.trim(),
      category: fields.category.value.trim(),
      price: Number(fields.price.value),
      stock: Number.parseInt(fields.stock.value, 10),
      image: fields.image.value.trim(),
      description: fields.description.value.trim(),
    };
    const id = form.dataset.id;

    submit.disabled = true;
    try {
      if (id) await productsApi.update(id, product);
      else await productsApi.create(product);
      modal.hide();
      toast(id ? 'Producto actualizado' : 'Producto creado');
      await load();
    } catch (error) {
      alertError(error.message);
    } finally {
      submit.disabled = false;
    }
  });

  load();
}

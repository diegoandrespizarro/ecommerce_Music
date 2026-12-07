import { mountLayout, handleCartAction } from '../layout.js';
import { cart } from '../cart.js';
import { productsApi } from '../api.js';
import { url } from '../config.js';
import { escapeHTML, formatPrice, confirmDialog, alertError } from '../utils.js';

mountLayout({ active: 'cart' });

const listEl = document.getElementById('checkout-list');
const summaryEl = document.getElementById('checkout-summary');
const layoutEl = document.getElementById('checkout-layout');
const successEl = document.getElementById('checkout-success');

function lineTemplate(item) {
  const atMax = item.qty >= item.stock;
  return `
    <article class="checkout-line">
      <img src="${escapeHTML(item.image)}" alt="" class="checkout-line__img" loading="lazy">
      <div class="checkout-line__info">
        <span class="checkout-line__cat">${escapeHTML(item.category ?? '')}</span>
        <h2 class="checkout-line__title">${escapeHTML(item.title)}</h2>
        <span class="text-muted small">${formatPrice(item.price)} c/u · Stock: ${item.stock}</span>
      </div>
      <div class="qty-control" role="group" aria-label="Cantidad">
        <button data-action="dec" data-id="${escapeHTML(item.id)}" aria-label="Restar uno"><i class="bi bi-dash"></i></button>
        <span>${item.qty}</span>
        <button data-action="inc" data-id="${escapeHTML(item.id)}" aria-label="Sumar uno" ${atMax ? 'disabled' : ''}><i class="bi bi-plus"></i></button>
      </div>
      <strong class="checkout-line__total">${formatPrice(item.price * item.qty)}</strong>
      <button class="cart-item__remove" data-action="remove" data-id="${escapeHTML(item.id)}" aria-label="Quitar ${escapeHTML(item.title)}">
        <i class="bi bi-x-lg"></i>
      </button>
    </article>`;
}

function render(items) {
  if (!successEl.hidden) return;

  if (items.length === 0) {
    layoutEl.innerHTML = `
      <div class="col-12">
        <div class="empty-state empty-state--page">
          <i class="bi bi-bag"></i>
          <h2 class="h4">Tu carrito está vacío</h2>
          <p>Explorá el catálogo y encontrá tu próximo instrumento.</p>
          <a class="btn btn-dark" href="${url('index.html#productos')}">Ver productos</a>
        </div>
      </div>`;
    return;
  }

  listEl.innerHTML = items.map(lineTemplate).join('');
  const units = items.reduce((sum, i) => sum + i.qty, 0);
  summaryEl.querySelector('[data-summary-units]').textContent = `${units} ${units === 1 ? 'unidad' : 'unidades'}`;
  summaryEl.querySelector('[data-summary-subtotal]').textContent = formatPrice(cart.total);
  summaryEl.querySelector('[data-summary-total]').textContent = formatPrice(cart.total);
}

listEl.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (button) handleCartAction(button.dataset.action, button.dataset.id);
});

document.getElementById('checkout-btn').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  const confirmed = await confirmDialog({
    title: '¿Confirmás la compra?',
    text: `Total a pagar: ${formatPrice(cart.total)}`,
    confirmText: 'Confirmar compra',
  });
  if (!confirmed) return;

  button.disabled = true;
  button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Procesando…';

  const order = {
    number: `TMH-${Date.now().toString().slice(-6)}`,
    date: new Date(),
    items: cart.items.map((item) => ({ ...item })),
    total: cart.total,
  };

  try {
    // Descuenta el stock de los productos que vienen de la API.
    await Promise.allSettled(
      order.items
        .filter((item) => item.source === 'api')
        .map((item) => productsApi.updateStock(item.id, Math.max(item.stock - item.qty, 0))),
    );

    downloadReceipt(order);
    cart.clear();
    showSuccess(order);
  } catch (error) {
    alertError(error.message);
    button.disabled = false;
    button.textContent = 'Finalizar compra';
  }
});

function showSuccess(order) {
  layoutEl.hidden = true;
  successEl.hidden = false;
  successEl.querySelector('[data-order-number]').textContent = order.number;
  successEl.querySelector('[data-order-total]').textContent = formatPrice(order.total);
  successEl.querySelector('[data-download]').addEventListener('click', () => downloadReceipt(order));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/** Genera el comprobante de compra en PDF con jsPDF. */
function downloadReceipt(order) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const money = (n) => formatPrice(n).replace(/ /g, ' ');

  // Encabezado
  doc.setFillColor(17, 17, 17);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('THE MUSIC HOUSE', margin, 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Comprobante de compra', margin, 24);
  doc.text(`Orden ${order.number}`, pageWidth - margin, 16, { align: 'right' });
  doc.text(order.date.toLocaleString('es-AR'), pageWidth - margin, 24, { align: 'right' });

  // Tabla
  let y = 50;
  const cols = { product: margin, qty: 120, unit: 150, total: pageWidth - margin };
  const header = () => {
    doc.setTextColor(120);
    doc.setFontSize(9);
    doc.text('PRODUCTO', cols.product, y);
    doc.text('CANT.', cols.qty, y, { align: 'right' });
    doc.text('UNITARIO', cols.unit + 12, y, { align: 'right' });
    doc.text('SUBTOTAL', cols.total, y, { align: 'right' });
    doc.setDrawColor(220);
    doc.line(margin, y + 3, pageWidth - margin, y + 3);
    y += 11;
  };
  header();

  doc.setFontSize(10);
  order.items.forEach((item) => {
    const titleLines = doc.splitTextToSize(item.title, cols.qty - margin - 10);
    const rowHeight = titleLines.length * 5 + 5;
    if (y + rowHeight > pageHeight - 40) {
      doc.addPage();
      y = 24;
      header();
    }
    doc.setTextColor(20);
    doc.text(titleLines, cols.product, y);
    doc.text(String(item.qty), cols.qty, y, { align: 'right' });
    doc.text(money(item.price), cols.unit + 12, y, { align: 'right' });
    doc.text(money(item.price * item.qty), cols.total, y, { align: 'right' });
    y += rowHeight;
    doc.setDrawColor(240);
    doc.line(margin, y - 3, pageWidth - margin, y - 3);
  });

  // Total
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(17);
  doc.text('TOTAL', cols.unit - 20, y);
  doc.text(money(order.total), cols.total, y, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text('Proyecto académico — The Music House es una tienda ficticia. Este comprobante no tiene validez fiscal.', pageWidth / 2, pageHeight - 12, { align: 'center' });

  doc.save(`Comprobante_${order.number}.pdf`);
}

cart.subscribe(render);

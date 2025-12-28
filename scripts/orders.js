// Page Commandes : rend dynamiquement les commandes depuis localStorage et les produits chargés
import { orders } from '../data/order.js';
import { products, loadProducts, loadProductsFetch, getProduct } from '../data/products.js';
import { getDeliveryOption } from '../data/deliveryOptions.js';
import { formatCurrency } from './utils/money.js';
import { calculateCartQuantity } from '../data/cart.js';

function formatDate(isoString) {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '';
    const month = d.toLocaleString(undefined, { month: 'long' });
    const day = d.getDate();
    return `${month} ${day}`;
  } catch { return ''; }
}

function computeOrderTotals(items) {
  let productPriceCents = 0;
  let shippingPriceCents = 0;
  for (const it of items) {
    const p = getProduct(it.productId);
    if (p) productPriceCents += (p.priceCents || 0) * (it.quantity || 0);
    const d = getDeliveryOption(it.deliveryOptionId);
    if (d) shippingPriceCents += (d.priceCents || 0);
  }
  const subtotal = productPriceCents + shippingPriceCents;
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + tax;
  return { productPriceCents, shippingPriceCents, subtotal, tax, total };
}

function renderOrders() {
  const grid = document.querySelector('.orders-grid');
  if (!grid) return;

  if (!Array.isArray(orders) || orders.length === 0) {
    grid.innerHTML = '<div class="text-center text-gray-500">Aucune commande pour le moment.</div>';
    return;
  }

  const out = [];
  for (const order of orders) {
    const id = order.id || order.orderId || '';
    const createdAt = order.createdAt || new Date().toISOString();
    const items = Array.isArray(order.items) ? order.items : [];
    const { total } = computeOrderTotals(items);

    const headerHTML = `
      <div class="order-header">
        <div class="order-header-left-section">
          <div class="order-date">
            <div class="order-header-label">Commande passée :</div>
            <div>${formatDate(createdAt) || ''}</div>
          </div>
          <div class="order-total">
            <div class="order-header-label">Total :</div>
            <div>${formatCurrency(total)}</div>
          </div>
        </div>
        <div class="order-header-right-section">
          <div class="order-header-label">ID de commande :</div>
          <div>${id}</div>
        </div>
      </div>`;

    const itemsHTML = items.map((it) => {
      const p = getProduct(it.productId);
      if (!p) return '';
      const trackHref = id && p.id ? `tracking.html?orderId=${encodeURIComponent(id)}&productId=${encodeURIComponent(p.id)}` : 'tracking.html';
      return `
        <div class="product-image-container">
          <img src="${p.image}">
        </div>
        <div class="product-details">
          <div class="product-name">${p.name}</div>
          <div class="product-delivery-date">&nbsp;</div>
          <div class="product-quantity">Quantité : ${it.quantity || 1}</div>
          <a href="product.html?productId=${p.id}">
            <button class="buy-again-button button-primary">
              <img class="buy-again-icon" src="images/icons/buy-again.png">
              <span class="buy-again-message">Racheter</span>
            </button>
          </a>
        </div>
        <div class="product-actions">
          <a href="${trackHref}">
            <button class="track-package-button button-secondary">Suivre le colis</button>
          </a>
        </div>`;
    }).join('');

    out.push(`<div class="order-container">
      ${headerHTML}
      <div class="order-details-grid">${itemsHTML}</div>
    </div>`);
  }

  grid.innerHTML = out.join('');
}

async function main() {
  // Update cart badge in header
  const el = document.querySelector('.js-cart-quantity');
  if (el) el.textContent = calculateCartQuantity();

  try {
    await loadProductsFetch();
  } catch {
    await new Promise((resolve) => loadProducts(resolve));
  }
  renderOrders();
}

main();



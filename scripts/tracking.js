// Page Suivi (tracking) : met à jour le produit suivi, la date estimée et la progression
import { orders } from '../data/order.js';
import { products, loadProducts, loadProductsFetch, getProduct } from '../data/products.js';
import { getDeliveryOption, calculateDeliveryDate } from '../data/deliveryOptions.js';

function qs(sel, root = document) { return root.querySelector(sel); }
function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

// Formatage lisible en français (lundi 1 janvier)
function formatFrDate(d) {
  try {
    return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  } catch { return ''; }
}

function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

// Calcule un pourcentage d'avancement entre la date de commande et la date de livraison estimée
// 0-49% = Préparation, 50-99% = Expédié, 100%+ = Livré
function computeProgress(order, item) {
  const now = new Date();
  const start = order?.createdAt ? new Date(order.createdAt) : new Date(Date.now() - 24*60*60*1000);
  const option = getDeliveryOption(item?.deliveryOptionId);
  const end = calculateDeliveryDate(option, start);
  const total = Math.max(1, (end - start));
  const done = clamp(Math.floor(((now - start) / total) * 100), 0, 120);
  return { percent: done, start, end };
}

// Met à jour le libellé d'état au-dessus de la barre
function setStatus(percent) {
  const labels = qsa('.progress-labels-container .progress-label');
  labels.forEach(l => l.classList.remove('current-status'));
  if (!labels.length) return;
  if (percent >= 100) {
    labels[2]?.classList.add('current-status');
  } else if (percent >= 50) {
    labels[1]?.classList.add('current-status');
  } else {
    labels[0]?.classList.add('current-status');
  }
}

// S'assure que la liste des produits est chargée (API -> fallback)
async function ensureProducts() {
  if (Array.isArray(products) && products.length) return;
  try { await loadProductsFetch(); } catch { await new Promise((r) => loadProducts(r)); }
}

async function main() {
  await ensureProducts();

  const url = new URL(window.location.href);
  const orderId = url.searchParams.get('orderId');
  const productId = url.searchParams.get('productId');

  // Sélection de la commande (par ID d'URL sinon la plus récente)
  let order = Array.isArray(orders) ? orders.find(o => (o.id||o.orderId) === orderId) : null;
  if (!order && Array.isArray(orders) && orders.length) order = orders[0];
  if (!order) return; // nothing to render

  // Sélection du produit au sein de la commande
  let item = Array.isArray(order.items) ? order.items.find(i => i.productId === productId) : null;
  if (!item && Array.isArray(order.items) && order.items.length) item = order.items[0];
  if (!item) return;

  // Informations du produit
  const p = getProduct(item.productId);
  if (p) {
    const img = qs('.tracking-product-image'); if (img) img.src = p.image;
    const infos = qsa('.tracking-product-info');
    if (infos[0]) infos[0].textContent = p.name || '';
    if (infos[1]) infos[1].textContent = `Quantité : ${item.quantity || 1}`;
  }

  // Dates + libellé de livraison estimée (jours ouvrés)
  const option = getDeliveryOption(item.deliveryOptionId);
  const start = order?.createdAt ? new Date(order.createdAt) : new Date();
  const eta = calculateDeliveryDate(option, start);
  const dateEl = qs('.tracking-delivery-date');
  if (dateEl) dateEl.textContent = `Arrivée prévue ${formatFrDate(eta)}`;

  // Progression + état courant (mise à jour automatique)
  const applyProgress = () => {
    const { percent, end } = computeProgress(order, item);
    const barEl = qs('.progress-bar');
    if (barEl) barEl.style.width = `${clamp(percent, 0, 100)}%`;
    setStatus(percent);
    if (percent >= 100 && !item.deliveredAt) {
      item.deliveredAt = new Date().toISOString();
      try { localStorage.setItem('orders', JSON.stringify(orders)); } catch {}
      const d = qs('.tracking-delivery-date');
      if (d) d.textContent = `Livré le ${formatFrDate(end)}`;
    }
  };
  applyProgress();
  setInterval(applyProgress, 5000);
}

main();

// paymentSummary.js — résumé + coordonnées + reçu imprimable + email (optionnel)
import { cart, calculateCartQuantity, clearCart } from '../../data/cart.js';
import { getProduct } from '../../data/products.js';
import { getDeliveryOption } from '../../data/deliveryOptions.js';
import { formatCurrency } from '../utils/money.js';
import { addOrder } from '../../data/order.js';

export function renderPaymentSummary() {
  let productPriceCents = 0;
  let shippingPriceCents = 0;

  cart.forEach((cartItem) => {
    const product = getProduct(cartItem.productId);
    productPriceCents += (product?.priceCents || 0) * cartItem.quantity;
    const deliveryOption = getDeliveryOption(cartItem.deliveryOptionId);
    shippingPriceCents += deliveryOption ? deliveryOption.priceCents : 0;
  });

  const totalCents = productPriceCents + shippingPriceCents; // Pas de taxes
  const itemsCount = calculateCartQuantity();
  const contact = JSON.parse(localStorage.getItem('checkoutContact') || '{}');

  const paymentSummaryHTML = `
    <div class="payment-summary-title">Résumé de la commande</div>

    <div class="payment-summary-row">
      <div>Articles (${itemsCount}) :</div>
      <div class="payment-summary-money">${formatCurrency(productPriceCents)}</div>
    </div>

    <div class="payment-summary-row">
      <div>Livraison :</div>
      <div class="payment-summary-money">${formatCurrency(shippingPriceCents)}</div>
    </div>

    <div class="payment-summary-row total-row">
      <div>Total :</div>
      <div class="payment-summary-money js-total-price">${formatCurrency(totalCents)}</div>
    </div>

    <div class="mt-4 border-t border-amazon-border-gray pt-3">
      <div class="text-sm font-bold mb-2">Informations de livraison</div>
      <label class="block text-sm mb-1">Ville</label>
      <input class="form-input js-co-city" placeholder="Ex: Abidjan" value="${contact.city || ''}">
      <label class="block text-sm mt-2 mb-1">Commune / Quartier</label>
      <input class="form-input js-co-area" placeholder="Ex: Cocody" value="${contact.area || ''}">
      <label class="block text-sm mt-2 mb-1">Téléphone</label>
      <input class="form-input js-co-phone" type="tel" placeholder="Ex: 0700000000" value="${contact.phone || ''}">
      <label class="block text-sm mt-2 mb-1">E‑mail</label>
      <input class="form-input js-co-email" type="email" placeholder="exemple@gmail.com" value="${contact.email || ''}">
    </div>

    <div class="mt-4">
      <button class="place-order-button button-primary js-place-order w-full">Passer votre commande</button>
    </div>
  `;

  const container = document.querySelector('.js-payment-summary');
  if (!container) return;
  container.innerHTML = paymentSummaryHTML;

  document.querySelector('.js-place-order')?.addEventListener('click', async () => {
    const city = document.querySelector('.js-co-city')?.value?.trim();
    const area = document.querySelector('.js-co-area')?.value?.trim();
    const phone = document.querySelector('.js-co-phone')?.value?.trim();
    const email = document.querySelector('.js-co-email')?.value?.trim();

    // Sauvegarde locale
    localStorage.setItem('checkoutContact', JSON.stringify({ city, area, phone, email }));

    // Snapshot des items pour commande/pdf/email
    const itemsSnapshot = cart.map(({ productId, quantity, deliveryOptionId }) => ({ productId, quantity, deliveryOptionId }));

    // Crée une commande locale avec les items
    addOrder({ cart: itemsSnapshot });

    // Reçu imprimable (l’utilisateur peut enregistrer en PDF)
    try {
      openPrintableReceipt({ city, area, phone, email, items: itemsSnapshot, itemsCount, productPriceCents, shippingPriceCents, totalCents });
    } catch {}

    // Email (si serveur mail() actif)
    try {
      await fetch('api/public/orders/email.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildEmailPayload({ city, area, phone, email, items: itemsSnapshot }))
      });
    } catch {}

    // Vider le panier et quitter la page
    clearCart();
    window.location.href = 'orders.html';
  });
}

function buildEmailPayload({ city, area, phone, email, items }) {
  const rows = items.map((it) => {
    const p = getProduct(it.productId);
    const total = p ? formatCurrency(p.priceCents * it.quantity) : '';
    return `<tr><td>${p?.name || it.productId}</td><td align="center">${it.quantity}</td><td align="right">${total}</td></tr>`;
  }).join('');
  const html = `
    <h3>Votre commande</h3>
    <p><b>Ville:</b> ${city || ''} &nbsp; <b>Zone:</b> ${area || ''} &nbsp; <b>Téléphone:</b> ${phone || ''}</p>
    <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
      <thead><tr><th align="left">Produit</th><th>Qté</th><th align="right">Total</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;
  return { to: email, subject: 'Confirmation de commande', html };
}

function openPrintableReceipt({ city, area, phone, email, items, itemsCount, productPriceCents, shippingPriceCents, totalCents }) {
  const w = window.open('', '_blank');
  if (!w) return;
  const rows = items.map((it) => {
    const p = getProduct(it.productId);
    const total = p ? formatCurrency(p.priceCents * it.quantity) : '';
    return `<tr><td>${p?.name || it.productId}</td><td align="center">${it.quantity}</td><td align="right">${total}</td></tr>`;
  }).join('');
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Reçu</title>
    <style>body{font-family:Arial,sans-serif;padding:16px} table{width:100%;border-collapse:collapse;margin-top:8px} th,td{border:1px solid #ddd;padding:6px}</style>
    </head><body>
      <h2>Reçu de commande</h2>
      <p><b>Articles:</b> ${itemsCount}</p>
      <p><b>Ville:</b> ${city || ''} &nbsp; <b>Zone:</b> ${area || ''} &nbsp; <b>Téléphone:</b> ${phone || ''} &nbsp; <b>E‑mail:</b> ${email || ''}</p>
      <table>
        <thead><tr><th align="left">Produit</th><th>Qté</th><th align="right">Total</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p><b>Total articles:</b> ${formatCurrency(productPriceCents)}<br>
         <b>Livraison:</b> ${formatCurrency(shippingPriceCents)}<br>
         <b>Total:</b> ${formatCurrency(totalCents)}</p>
      <script>window.onload = () => window.print();<\/script>
    </body></html>`);
  w.document.close();
}


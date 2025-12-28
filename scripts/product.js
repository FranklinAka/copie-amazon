// product.js — commentaires FR
import { products, loadProducts, loadProductsFetch, getProduct } from '../data/products.js';
import { addToCart, calculateCartQuantity } from '../data/cart.js';
import { formatCurrency } from './utils/money.js';
import { ciLocations } from './data/ci-locations.js';

function getParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

function updateCartHeader() {
  const qty = calculateCartQuantity();
  const el = document.querySelector('.js-cart-quantity');
  if (el) el.textContent = qty;
}

function populateLocations() {
  const citySelect = document.querySelector('.js-city');
  const areaSelect = document.querySelector('.js-area');
  const areaLabel = document.querySelector('.js-area-label');
  if (!citySelect || !areaSelect || !areaLabel) return;

  // Fill cities
  citySelect.innerHTML = `<option value="" disabled selected>Choisir une ville</option>` +
    ciLocations.map(c => `<option value="${c.name}">${c.name}</option>`).join('');

  function refreshArea() {
    const cityName = citySelect.value;
    const entry = ciLocations.find(c => c.name === cityName);
    areaSelect.innerHTML = '';
    if (!entry) return;
    const hasCommunes = Array.isArray(entry.communes);
    areaLabel.textContent = hasCommunes ? 'Commune' : 'Quartier';
    const list = hasCommunes ? entry.communes : (entry.quartiers || []);
    areaSelect.innerHTML = list.map(v => `<option value="${v}">${v}</option>`).join('');
  }

  citySelect.addEventListener('change', refreshArea);
}

async function main() {
  updateCartHeader();
  populateLocations();

  // Ensure products are loaded
  try {
    await loadProductsFetch();
  } catch (_) {
    // fallback to XHR version if needed
    await new Promise((resolve) => loadProducts(resolve));
  }

  const productId = getParam('productId');
  const product = getProduct(productId);
  if (!product) return;

  // Fill UI
  const img = document.querySelector('.js-product-image');
  const nameEl = document.querySelector('.js-product-name');
  const priceEl = document.querySelector('.js-product-price');
  const starsEl = document.querySelector('.js-product-stars');
  const ratingCountEl = document.querySelector('.js-product-rating-count');

  if (img) img.src = product.image;
  if (nameEl) nameEl.textContent = product.name;
  if (priceEl) priceEl.textContent = product.getPrice();
  if (starsEl) starsEl.src = product.getStarsUrl();
  if (ratingCountEl) ratingCountEl.textContent = `(${product.rating.count} avis)`;

  const addBtn = document.querySelector('.js-add-to-cart-detail');
  const qtySel = document.querySelector('.js-quantity');
  if (addBtn) {
    // Inject a lightweight confirmation message right after the button
    let msg = document.querySelector('.js-detail-add-message');
    if (!msg) {
      msg = document.createElement('div');
      msg.className = 'js-detail-add-message flex items-center gap-2 text-green-600 font-medium mt-3 h-6 transition-opacity duration-300 ease-in-out opacity-0 invisible';
      msg.innerHTML = `
        <div class="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center shrink-0">
          <svg class="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
          </svg>
        </div>
        <span class="leading-none inline-block">Ajouté</span>`;
      addBtn.insertAdjacentElement('afterend', msg);
    }
  }

  if (addBtn && qtySel) {
    addBtn.addEventListener('click', () => {
      const qty = Number(qtySel.value || '1');
      for (let i = 0; i < qty; i++) addToCart(product.id);
      updateCartHeader();

      // Show the confirmation for 2 seconds without layout shift
      const messageElement = document.querySelector('.js-detail-add-message');
      if (messageElement) {
        messageElement.classList.remove('opacity-0', 'invisible');
        const prevTid = messageElement.dataset.tid ? Number(messageElement.dataset.tid) : 0;
        if (prevTid) clearTimeout(prevTid);
        const tid = setTimeout(() => {
          messageElement.classList.add('opacity-0', 'invisible');
          delete messageElement.dataset.tid;
        }, 2000);
        messageElement.dataset.tid = String(tid);
      }
    });
  }

  // Search bar behavior: navigate to home with query
  const searchInput = document.querySelector('.search-bar');
  const searchBtn = document.querySelector('.search-button');
  const goSearch = () => {
    const q = (searchInput?.value || '').trim();
    if (q) window.location.href = `amazon.html?search=${encodeURIComponent(q)}`;
  };
  if (searchBtn) searchBtn.addEventListener('click', goSearch);
  if (searchInput) searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') goSearch(); });

  // suggestions désactivées
}

main();


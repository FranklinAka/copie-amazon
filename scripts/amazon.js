// amazon.js - commentaires FR
import { cart, addToCart, calculateCartQuantity } from '../data/cart.js';
import { products, loadProducts } from '../data/products.js';
import { formatCurrency } from './utils/money.js';
// import { attachSearchSuggestions } from './utils/search-suggest.js';

let currentQuery = '';
loadProducts(renderProductsGrid);

function getParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

function renderProductsGrid(list = products) {
  // Read initial query from URL (e.g., when coming from product page)
  const urlQuery = getParam('search');
  if (urlQuery && !currentQuery) {
    currentQuery = urlQuery;
    const input = document.querySelector('.search-bar');
    if (input) input.value = currentQuery;
  }

  const query = (currentQuery || '').trim().toLowerCase();
  const filtered = query
    ? list.filter((p) => {
        const nameMatch = (p.name || '').toLowerCase().includes(query);
        const kwMatch = Array.isArray(p.keywords)
          ? p.keywords.some((k) => String(k).toLowerCase().includes(query))
          : false;
        return nameMatch || kwMatch;
      })
    : list;

  let productsHTML = '';

  filtered.forEach((product) => {
    productsHTML += `
      <div class="product-container">
        <a href="product.html?productId=${product.id}" class="product-image-container">
          <img class="product-image" src="${product.image}">
        </a>

        <a href="product.html?productId=${product.id}" class="product-name limit-text-to-2-lines block text-inherit no-underline">
          ${product.name}
        </a>

        <div class="product-rating-container">
          <img class="product-rating-stars" src="${product.getStarsUrl()}">
          <div class="product-rating-count link-primary">${product.rating.count}</div>
        </div>

        <div class="product-price">
          ${product.getPrice()}
        </div>

        <div class="product-quantity-container">
          <select class="js-quantity-selector-${product.id}">
            <option selected value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
            <option value="6">6</option>
            <option value="7">7</option>
            <option value="8">8</option>
            <option value="9">9</option>
            <option value="10">10</option>
          </select>
        </div>

        ${product.extraInfoHTML()}

        <div class="product-spacer"></div>

        <div class="added-to-cart">
          <img src="images/icons/checkmark.png">
          Ajouté au panier
        </div>

        <div class="add-to-cart-message js-add-to-cart-message flex items-center gap-2 text-green-600 font-medium mb-2 h-6 transition-opacity duration-300 ease-in-out opacity-0 invisible">
          <div class="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center shrink-0">
            <svg class="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
            </svg>
          </div>
          <span class="leading-none inline-block">Ajouté</span>
        </div>

        <button class="add-to-cart-button button-primary js-add-to-cart" data-product-id="${product.id}">
          Ajouter au panier
        </button>
      </div>
    `;
  });

  const grid = document.querySelector('.js-products-grid');
  if (grid)
    grid.innerHTML =
      productsHTML ||
      '<div class="col-span-full text-center text-gray-500 py-10">Aucun produit trouvé.</div>';

  function updateCartQuantity() {
    const cartQuantity = calculateCartQuantity();
    document.querySelector('.js-cart-quantity').innerHTML = cartQuantity;
  }

  // Normaliser l'affichage du message d'ajout pour éviter les sauts de layout
  document.querySelectorAll('.js-add-to-cart-message').forEach((el) => {
    el.classList.remove('hidden');
    el.classList.add('opacity-0', 'invisible');
    el.style.display = 'flex';
    el.style.alignItems = 'center';
    el.style.gap = '0.5rem';
    el.style.minHeight = '1.5rem';
  });

  document
    .querySelectorAll('.js-add-to-cart')
    .forEach((button) => {
      button.addEventListener('click', () => {
        const { productId } = button.dataset;

        // 13c. Utiliser document.querySelector pour récupérer le sélecteur de quantité
        const quantitySelector = document.querySelector(
          `.js-quantity-selector-${productId}`
        );

        // 13d. Récupérer la valeur sélectionnée dans le sélecteur de quantité
        const selectedQuantity = quantitySelector.value;

        // 13e. Convertir la valeur en nombre et utiliser cette quantité
        const quantity = Number(selectedQuantity);

        // Ajouter la quantité sélectionnée au panier
        for (let i = 0; i < quantity; i++) {
          addToCart(productId);
        }

        updateCartQuantity();

        // Afficher le message de confirmation sans changer la hauteur du layout
        const messageElement = button.parentElement.querySelector(
          '.js-add-to-cart-message'
        );
        messageElement.classList.remove('opacity-0', 'invisible');
        // Reset timer si multiple clics
        const prevTid = messageElement.dataset.tid
          ? Number(messageElement.dataset.tid)
          : 0;
        if (prevTid) clearTimeout(prevTid);
        const tid = setTimeout(() => {
          messageElement.classList.add('opacity-0', 'invisible');
          delete messageElement.dataset.tid;
        }, 2000);
        messageElement.dataset.tid = String(tid);
      });
    });

  // 14d: initialise la quantité du panier au chargement
  updateCartQuantity();

  // Attach search handlers once
  attachSearchHandlers();
  // Search suggestions temporarily disabled if helper is unavailable.
}

let searchHandlersAttached = false;
function attachSearchHandlers() {
  if (searchHandlersAttached) return;
  searchHandlersAttached = true;

  const searchInput = document.querySelector('.search-bar');
  const searchBtn = document.querySelector('.search-button');
  const trigger = () => {
    currentQuery = (searchInput?.value || '').trim();
    renderProductsGrid();
  };
  if (searchBtn) searchBtn.addEventListener('click', trigger);
  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') trigger();
    });
  }
}


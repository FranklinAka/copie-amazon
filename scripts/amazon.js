import {cart, addToCart} from '../data/cart.js';
import {products, loadProducts} from '../data/products.js';
import {formatCurrency} from './utils/money.js';

loadProducts(renderProductsGrid);

function renderProductsGrid() {
  let productsHTML = '';

  products.forEach((product) => {
    productsHTML += `
      <div class="product-container">
        <div class="product-image-container">
          <img class="product-image"
            src="${product.image}">
        </div>

        <div class="product-name limit-text-to-2-lines">
          ${product.name}
        </div>

        <div class="product-rating-container">
          <img class="product-rating-stars"
            src="${product.getStarsUrl()}">
          <div class="product-rating-count link-primary">
            ${product.rating.count}
          </div>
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
          Ajouté
        </div>

        <div class="add-to-cart-message js-add-to-cart-message flex items-center text-green-600 font-medium mb-2 transition-all duration-300 ease-in-out hidden">
          <div class="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
            <svg class="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
            </svg>
          </div>
          <span class="leading-none">Ajouté</span>
        </div>

        <button class="add-to-cart-button button-primary js-add-to-cart"
        data-product-id="${product.id}">
          Ajouter au panier
        </button>
      </div>
    `;
  });

  document.querySelector('.js-products-grid').innerHTML = productsHTML;

  function updateCartQuantity() {
    let cartQuantity = 0;

    cart.forEach((cartItem) => {
      cartQuantity += cartItem.quantity;
    });

    document.querySelector('.js-cart-quantity')
      .innerHTML = cartQuantity;
  }

  document.querySelectorAll('.js-add-to-cart')
    .forEach((button) => {
      button.addEventListener('click', () => {
        const { productId } = button.dataset;
        
        // 13c. Utiliser document.querySelector pour récupérer le sélecteur de quantité
        const quantitySelector = document.querySelector(`.js-quantity-selector-${productId}`);
        
        // 13d. Récupérer la valeur sélectionnée dans le sélecteur de quantité
        const selectedQuantity = quantitySelector.value;
        
        // 13e. Convertir la valeur en nombre et utiliser cette quantité
        const quantity = Number(selectedQuantity);
        
        // Ajouter la quantité sélectionnée au panier
        for (let i = 0; i < quantity; i++) {
          addToCart(productId);
        }
        
        updateCartQuantity();
        
        // Afficher le message de confirmation
        const messageElement = button.parentElement.querySelector('.js-add-to-cart-message');
        messageElement.style.display = 'block';
        
        // Masquer le message après 2 secondes
        setTimeout(() => {
          messageElement.style.display = 'none';
        }, 2000);
      });
    });
}
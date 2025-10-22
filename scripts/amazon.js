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
          Added
        </div>

        <div class="add-to-cart-message js-add-to-cart-message bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded-md text-sm font-medium mb-2 transition-all duration-300 ease-in-out" style="display: none;">
          ✅ Produit ajouté au panier !
        </div>

        <button class="add-to-cart-button button-primary js-add-to-cart"
        data-product-id="${product.id}">
          Add to Cart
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
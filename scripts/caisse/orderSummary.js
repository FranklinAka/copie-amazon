// orderSummary.js — commentaires FR
import {cart, removeFromCart, updateDeliveryOption, updateQuantity} from '../../data/cart.js';
import {products, getProduct} from '../../data/products.js';
import {formatCurrency} from '../utils/money.js';
import {hello} from 'https://unpkg.com/supersimpledev@1.0.1/hello.esm.js';
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';
import {deliveryOptions, getDeliveryOption, calculateDeliveryDate} from '../../data/deliveryOptions.js';
import {renderPaymentSummary} from './paymentSummary.js';
import {updateCartQuantity} from './quantity.js';

export function renderOrderSummary() {
  let cartSummaryHTML = '';

  cart.forEach((cartItem) => {
    const productId = cartItem.productId;

    const matchingProduct = getProduct(productId);

    const deliveryOptionId = cartItem.deliveryOptionId;

    const deliveryOption = getDeliveryOption(deliveryOptionId);

    const date = calculateDeliveryDate(deliveryOption, new Date());
    const dateString = date.toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long'
    });

    cartSummaryHTML += `
      <div class="cart-item-container js-cart-item-container js-cart-item-container-${matchingProduct.id}">
        <div class="delivery-date">
          Date de livraison : ${dateString}
        </div>

        <div class="cart-item-details-grid">
          <img class="product-image" src="${matchingProduct.image}">

          <div class="cart-item-details">
            <div class="product-name">
              <span class="js-product-name">${matchingProduct.name}</span>
            </div>
            <div class="product-price">
              ${matchingProduct.getPrice()}
            </div>
            <div class="product-quantity js-product-quantity-${matchingProduct.id}">
              <span class="quantity-label-container">
                Quantite : <span class="quantity-label">${cartItem.quantity}</span>
              </span>
              <span class="update-quantity-link link-primary js-update-link" data-product-id="${matchingProduct.id}">Modifier</span>
              <input type="number" min="0" class="quantity-input js-quantity-input-${matchingProduct.id}" value="${cartItem.quantity}">
              <span class="save-quantity-link link-primary js-save-link" data-product-id="${matchingProduct.id}">Enregistrer</span>
              <span class="delete-quantity-link link-primary js-delete-link js-delete-link-${matchingProduct.id}" data-product-id="${matchingProduct.id}">Supprimer</span>
            </div>
          </div>

          <div class="delivery-options">
            <div class="delivery-options-title">Choisissez une option de livraison :</div>
            ${deliveryOptionsHTML(matchingProduct, cartItem)}
          </div>
        </div>
      </div>
    `;
  });

  function deliveryOptionsHTML(matchingProduct, cartItem) {
    let html = '';

    deliveryOptions.forEach((deliveryOption) => {
      const date = calculateDeliveryDate(deliveryOption, new Date());
      const dateString = date.toLocaleDateString('fr-FR', {
        weekday: 'long', day: 'numeric', month: 'long'
      });

      const priceString = deliveryOption.priceCents === 0
        ? 'GRATUIT'
        : `${formatCurrency(deliveryOption.priceCents)} -`;

      const isChecked = deliveryOption.id === cartItem.deliveryOptionId;

      html += `
        <div class="delivery-option js-delivery-option js-delivery-option-${matchingProduct.id}-${deliveryOption.id}" data-product-id="${matchingProduct.id}" data-delivery-option-id="${deliveryOption.id}">
          <input type="radio" ${isChecked ? 'checked' : ''} class="delivery-option-input js-delivery-option-input-${matchingProduct.id}-${deliveryOption.id}" name="delivery-option-${matchingProduct.id}">
          <div>
            <div class="delivery-option-date">${dateString}</div>
            <div class="delivery-option-price">${priceString} Livraison</div>
          </div>
        </div>
      `
    });

    return html;
  }

  document.querySelector('.js-order-summary').innerHTML = cartSummaryHTML;

  // 14f: Update link handlers
  document.querySelectorAll('.js-update-link').forEach((link) => {
    link.addEventListener('click', () => {
      const productId = link.dataset.productId;
      const container = document.querySelector(`.js-product-quantity-${productId}`);
      if (!container) return;
      container.classList.add('is-editing-quantity');
      const input = container.querySelector(`.js-quantity-input-${productId}`);
      const current = container.querySelector('.quantity-label');
      if (input && current) input.value = current.textContent.trim();
      console.log('update productId', productId);
    });
  });

  // 14j/14k/14l/14m: Save link handlers
  document.querySelectorAll('.js-save-link').forEach((link) => {
    link.addEventListener('click', () => {
      const productId = link.dataset.productId;
      const container = document.querySelector(`.js-product-quantity-${productId}`);
      if (!container) return;
      const input = container.querySelector(`.js-quantity-input-${productId}`);
      const raw = input ? input.value : '';
      const newQuantity = Number(raw);
      if (Number.isNaN(newQuantity) || newQuantity < 0 || newQuantity >= 1000) {
        return;
      }

      updateQuantity(productId, newQuantity);

      if (newQuantity === 0) {
        const itemContainer = document.querySelector(`.js-cart-item-container-${productId}`);
        if (itemContainer) itemContainer.remove();
      } else {
        const label = container.querySelector('.quantity-label');
        if (label) label.textContent = newQuantity;
      }

      container.classList.remove('is-editing-quantity');
      renderPaymentSummary();
      updateCartQuantity();
    });
  });

  document.querySelectorAll('.js-delete-link')
    .forEach((link) => {
      link.addEventListener('click', () => {
        const productId = link.dataset.productId;
        removeFromCart(productId);

        const container = document.querySelector(
          `.js-cart-item-container-${productId}`
        );
        container.remove();

        renderPaymentSummary();
        // Update the checkout header quantity after deletion
        updateCartQuantity();
      });
    });

  document.querySelectorAll('.js-delivery-option')
    .forEach((element) => {
      element.addEventListener('click', () => {
        const {productId, deliveryOptionId} = element.dataset;
        updateDeliveryOption(productId, deliveryOptionId);
        renderOrderSummary();
        renderPaymentSummary();
      });
    });
}


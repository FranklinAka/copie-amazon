import { calculateCartQuantity } from '../../data/cart.js';

// Updates the items count in the checkout header link
export function updateCartQuantity() {
  const itemsLink = document.querySelector('.js-checkout-items-link');
  if (!itemsLink) return;

  const cartQuantity = calculateCartQuantity();
  itemsLink.innerHTML = `${cartQuantity} articles`;
}

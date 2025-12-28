import { cart } from './cart.js';

export const orders = JSON.parse(localStorage.getItem('orders')) || [];

export function addOrder(order) {
  // Normalize order so Orders page can render even if backend omits fields
  const id = order?.id || order?.orderId || `local-${Date.now()}`;
  const createdAt = order?.createdAt || new Date().toISOString();
  const items = Array.isArray(order?.items)
    ? order.items
    : Array.isArray(order?.products)
      ? order.products
      : Array.isArray(order?.cart)
        ? order.cart
        : cart.map(({ productId, quantity, deliveryOptionId }) => ({ productId, quantity, deliveryOptionId }));

  const normalized = {
    id,
    orderId: id,
    createdAt,
    items
  };

  orders.unshift(normalized);
  saveToStorage();
}

function saveToStorage() {
  localStorage.setItem('orders', JSON.stringify(orders));
}

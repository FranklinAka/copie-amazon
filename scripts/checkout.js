// checkout.js — commentaires FR
import {renderOrderSummary} from './caisse/orderSummary.js';
import {renderPaymentSummary} from './caisse/paymentSummary.js';
import {loadProducts, loadProductsFetch} from '../data/products.js';
import {loadCart, loadCartFetch} from '../data/cart.js';
// import '../data/cart-class.js';
// import '../data/backend-practice.js';
import {updateCartQuantity} from './caisse/quantity.js';

async function loadPage() {
  try {
    await Promise.all([
      loadProductsFetch(),
      loadCartFetch()
    ]);
  } catch (error) {
    console.log('Erreur inattendue. Veuillez reessayer plus tard.');
  }

  renderOrderSummary();
  renderPaymentSummary();
  // 14b/14c: mettre à jour la quantité dans l'en-tête Checkout
  updateCartQuantity();
}
loadPage();

/*
Promise.all([
  loadProductsFetch(),
  new Promise((resolve) => {
    loadCart(() => {
      resolve();
    });
  })

]).then((values) => {
  console.log(values);
  renderOrderSummary();
  renderPaymentSummary();
});
*/

/*
new Promise((resolve) => {
  loadProducts(() => {
    resolve('value1');
  });

}).then((value) => {
  console.log(value);

  return new Promise((resolve) => {
    loadCart(() => {
      resolve();
    });
  });

}).then(() => {
  renderOrderSummary();
  renderPaymentSummary();
});
*/

/*
loadProducts(() => {
  loadCart(() => {
    renderOrderSummary();
    renderPaymentSummary();
  });
});
*/




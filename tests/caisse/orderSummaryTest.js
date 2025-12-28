import {renderOrderSummary} from '../../scripts/caisse/orderSummary.js';
import {getProduct} from '../../data/products.js';
import {loadFromStorage, cart} from '../../data/cart.js';
import {loadProducts, loadProductsFetch} from '../../data/products.js';

describe('test suite: renderOrderSummary', () => {
  const productId1 = 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6';
  const productId2 = '15b6fc6f-327a-4ec4-896f-486349e85a3d';

  beforeAll(async () => {
    await loadProductsFetch();
  });

  beforeEach(() => {
    spyOn(localStorage, 'setItem');

    document.querySelector('.js-test-container').innerHTML = `
      <div class="js-order-summary"></div>
      <div class="js-payment-summary"></div>
    `;

    spyOn(localStorage, 'getItem').and.callFake(() => {
      return JSON.stringify([{
        productId: productId1,
        quantity: 2,
        deliveryOptionId: '1'
      }, {
        productId: productId2,
        quantity: 1,
        deliveryOptionId: '2'
      }]);
    });
    loadFromStorage();

    renderOrderSummary();
  });

  afterEach(() => {
    document.querySelector('.js-test-container').innerHTML = '';
  });

  it('displays the cart', () => {
    expect(
      document.querySelectorAll('.js-cart-item-container').length
    ).toEqual(2);
    expect(
      document.querySelector(`.js-product-quantity-${productId1}`).innerText
    ).toContain('Quantite : 2');
    expect(
      document.querySelector(`.js-product-quantity-${productId2}`).innerText
    ).toContain('Quantite : 1');

    // 16g: product names displayed
    const name1 = document.querySelector(`.js-cart-item-container-${productId1} .js-product-name`).textContent.trim();
    const name2 = document.querySelector(`.js-cart-item-container-${productId2} .js-product-name`).textContent.trim();
    expect(name1).toEqual(getProduct(productId1).name);
    expect(name2).toEqual(getProduct(productId2).name);

    // 16h: prices show currency
    const priceEls = Array.from(document.querySelectorAll('.product-price'));
    expect(priceEls.every(el => /FCFA/.test(el.textContent))).toBeTrue();
  });

  it('removes a product', () => {
    document.querySelector(`.js-delete-link-${productId1}`).click();
    expect(
      document.querySelectorAll('.js-cart-item-container').length
    ).toEqual(1);
    expect(
      document.querySelector(`.js-cart-item-container-${productId1}`)
    ).toEqual(null);
    expect(
      document.querySelector(`.js-cart-item-container-${productId2}`)
    ).not.toEqual(null);
    expect(cart.length).toEqual(1);
    expect(cart[0].productId).toEqual(productId2);

  });

  it('updates the delivery option (3rd option of 1st product)', () => {
    // 16j: click 3rd option for first product
    const optionEl = document.querySelector(`.js-delivery-option-${productId1}-3`);
    optionEl.click();

    // After re-render, get the new input and check it is checked
    const input = document.querySelector(`.js-delivery-option-input-${productId1}-3`);
    expect(input.checked).toBeTrue();

    // Cart length stays correct and first item updated
    expect(cart.length).toBeGreaterThan(0);
    expect(cart[0].productId).toEqual(productId1);
    expect(cart[0].deliveryOptionId).toEqual('3');

    // Check payment summary values
    const shipping = document.querySelector('.js-shipping-price').textContent.trim();
    const total = document.querySelector('.js-total-price').textContent.trim();
    expect(shipping).toEqual('1498 FCFA');
    expect(total).toEqual('6350 FCFA');
  });
});

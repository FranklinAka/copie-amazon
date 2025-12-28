import {addToCart, cart, loadFromStorage, removeFromCart, updateDeliveryOption} from '../../data/cart.js';
describe('test suite: addToCart', () => {
  beforeEach(() => {
    spyOn(localStorage, 'setItem');
  });

  it('adds an existing product to the cart', () => {
    spyOn(localStorage, 'getItem').and.callFake(() => {
      return JSON.stringify([{
        productId: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
        quantity: 1,
        deliveryOptionId: '1'
      }]);
    });
    loadFromStorage();

    addToCart('e43638ce-6aa0-4b85-b27f-e1d07eb678c6');
    expect(cart.length).toEqual(1);
    expect(cart[0].productId).toEqual('e43638ce-6aa0-4b85-b27f-e1d07eb678c6');
    expect(cart[0].quantity).toEqual(2);
    // 16c: check saved value
    expect(localStorage.setItem).toHaveBeenCalledTimes(1);
    expect(localStorage.setItem).toHaveBeenCalledWith('cart', JSON.stringify([
      { productId: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6', quantity: 2, deliveryOptionId: '1' }
    ]));
  });

  it('adds a new product to the cart', () => {
    spyOn(localStorage, 'getItem').and.callFake(() => {
      return JSON.stringify([]);
    });
    loadFromStorage();

    addToCart('e43638ce-6aa0-4b85-b27f-e1d07eb678c6');
    expect(cart.length).toEqual(1);
    expect(cart[0].productId).toEqual('e43638ce-6aa0-4b85-b27f-e1d07eb678c6');
    expect(cart[0].quantity).toEqual(1);
    // 16d: check saved value
    expect(localStorage.setItem).toHaveBeenCalledTimes(1);
    expect(localStorage.setItem).toHaveBeenCalledWith('cart', JSON.stringify([
      { productId: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6', quantity: 1, deliveryOptionId: '1' }
    ]));
  });
});

// 16i: tests for removeFromCart()
describe('test suite: removeFromCart', () => {
  beforeEach(() => {
    spyOn(localStorage, 'setItem');
  });

  it('removes a product that exists in the cart', () => {
    spyOn(localStorage, 'getItem').and.callFake(() => {
      return JSON.stringify([
        { productId: 'id-1', quantity: 2, deliveryOptionId: '1' },
        { productId: 'id-2', quantity: 1, deliveryOptionId: '2' }
      ]);
    });
    loadFromStorage();

    removeFromCart('id-1');
    expect(cart.length).toEqual(1);
    expect(cart[0].productId).toEqual('id-2');
    expect(localStorage.setItem).toHaveBeenCalledTimes(1);
    expect(localStorage.setItem).toHaveBeenCalledWith('cart', JSON.stringify([
      { productId: 'id-2', quantity: 1, deliveryOptionId: '2' }
    ]));
  });

  it("does nothing when removing a product that doesn't exist", () => {
    spyOn(localStorage, 'getItem').and.callFake(() => {
      return JSON.stringify([
        { productId: 'id-2', quantity: 1, deliveryOptionId: '2' }
      ]);
    });
    loadFromStorage();

    removeFromCart('id-unknown');
    expect(cart.length).toEqual(1);
    expect(cart[0].productId).toEqual('id-2');
    expect(localStorage.setItem).toHaveBeenCalledTimes(1);
    expect(localStorage.setItem).toHaveBeenCalledWith('cart', JSON.stringify([
      { productId: 'id-2', quantity: 1, deliveryOptionId: '2' }
    ]));
  });
});

// 16k/16l/16m: tests for updateDeliveryOption()
describe('test suite: updateDeliveryOption', () => {
  beforeEach(() => {
    spyOn(localStorage, 'setItem');
  });

  it('updates delivery option for an item', () => {
    spyOn(localStorage, 'getItem').and.callFake(() => {
      return JSON.stringify([
        { productId: 'id-1', quantity: 1, deliveryOptionId: '1' }
      ]);
    });
    loadFromStorage();

    updateDeliveryOption('id-1', '3');
    expect(cart[0].deliveryOptionId).toEqual('3');
    expect(localStorage.setItem).toHaveBeenCalledTimes(1);
    expect(localStorage.setItem).toHaveBeenCalledWith('cart', JSON.stringify([
      { productId: 'id-1', quantity: 1, deliveryOptionId: '3' }
    ]));
  });

  it('edge: product not in cart -> do nothing', () => {
    spyOn(localStorage, 'getItem').and.callFake(() => {
      return JSON.stringify([
        { productId: 'id-2', quantity: 1, deliveryOptionId: '1' }
      ]);
    });
    loadFromStorage();

    updateDeliveryOption('id-missing', '2');
    // cart unchanged
    expect(cart).toEqual([
      { productId: 'id-2', quantity: 1, deliveryOptionId: '1' }
    ]);
    // 16l: should not save
    expect(localStorage.setItem).not.toHaveBeenCalled();
  });

  it('edge: invalid deliveryOptionId -> do nothing', () => {
    spyOn(localStorage, 'getItem').and.callFake(() => {
      return JSON.stringify([
        { productId: 'id-1', quantity: 1, deliveryOptionId: '1' }
      ]);
    });
    loadFromStorage();

    updateDeliveryOption('id-1', 'invalid');
    // unchanged
    expect(cart[0].deliveryOptionId).toEqual('1');
    // 16m: should not save
    expect(localStorage.setItem).not.toHaveBeenCalled();
  });
});

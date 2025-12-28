// Gestion du panier (stockage local, quantités, livraison)
import { getDeliveryOption } from './deliveryOptions.js';

export let cart; // tableau des lignes du panier { productId, quantity, deliveryOptionId }

loadFromStorage();

// Charge le panier depuis localStorage (ou crée un panier par défaut)
export function loadFromStorage() {
  cart = JSON.parse(localStorage.getItem('cart'));

  if (!cart) {
    cart = [{
      productId: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
      quantity: 2,
      deliveryOptionId: '1'
    }, {
      productId: '15b6fc6f-327a-4ec4-896f-486349e85a3d',
      quantity: 1,
      deliveryOptionId: '2'
    }];
  }
}

// Persiste le panier dans localStorage
function saveToStorage() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Ajoute 1 unité d'un produit au panier (ou incrémente s'il existe déjà)
export function addToCart(productId) {
  let matchingItem;

  cart.forEach((cartItem) => {
    if (productId === cartItem.productId) {
      matchingItem = cartItem;
    }
  });

  if (matchingItem) {
    matchingItem.quantity += 1;
  } else {
    cart.push({
      productId,
      quantity: 1,
      deliveryOptionId: '1'
    });
  }

  saveToStorage();
}

// Supprime complètement une ligne de panier via son productId
export function removeFromCart(productId) {
  const newCart = [];

  cart.forEach((cartItem) => {
    if (cartItem.productId !== productId) {
      newCart.push(cartItem);
    }
  });

  cart = newCart;

  saveToStorage();
}

// Met à jour l'option de livraison d'une ligne du panier
export function updateDeliveryOption(productId, deliveryOptionId) {
  let matchingItem;

  cart.forEach((cartItem) => {
    if (productId === cartItem.productId) {
      matchingItem = cartItem;
    }
  });

  // 16l : si produit non trouvé, ne rien faire
  if (!matchingItem) {
    return;
  }

  // 16m : vérifie que l'option de livraison existe
  const option = getDeliveryOption(deliveryOptionId);
  if (!option || option.id !== deliveryOptionId) {
    return;
  }

  matchingItem.deliveryOptionId = deliveryOptionId;

  saveToStorage();
}

// Version XHR (exercices) : charge un payload test et déclenche un callback
export function loadCart(fun) {
  const xhr = new XMLHttpRequest();

  xhr.addEventListener('load', () => {
    console.log(xhr.response);
    fun();
  });

  xhr.open('GET', 'https://supersimplebackend.dev/cart');
  xhr.send();
}

// Version async/await (utilisée pour lancer les chargements en parallèle sur checkout)
export async function loadCartFetch() {
  const response = await fetch('https://supersimplebackend.dev/cart');
  const text = await response.text();
  console.log(text);
  return text;
}

// 14e : calcule la quantité totale présente dans le panier
export function calculateCartQuantity() {
  let cartQuantity = 0;
  cart.forEach((cartItem) => {
    cartQuantity += cartItem.quantity;
  });
  return cartQuantity;
}

// 14l : met à jour la quantité d'un produit et persiste (retire les lignes à 0)
export function updateQuantity(productId, newQuantity) {
  let matchingItem;
  cart.forEach((cartItem) => {
    if (cartItem.productId === productId) {
      matchingItem = cartItem;
    }
  });

  if (matchingItem) {
    matchingItem.quantity = newQuantity;
    // remove items if quantity goes to 0
    cart = cart.filter(item => item.quantity > 0);
    saveToStorage();
  }
}

// Vide complètement le panier et persiste
export function clearCart() {
  cart = [];
  saveToStorage();
}

// header.js — Injecte une navbar unifiée sur toutes les pages

function headerTemplate() {
  return `
    <div class="amazon-header-left-section">
      <a href="amazon.html" class="header-link">
        <img class="amazon-logo" src="images/amazon-logo-white.png">
        <img class="amazon-mobile-logo" src="images/amazon-mobile-logo-white.png">
      </a>
    </div>

    <div class="amazon-header-middle-section">
      <input class="search-bar" type="text" placeholder="Rechercher">
      <button class="search-button">
        <img class="search-icon" src="images/icons/search-icon.png">
      </button>
    </div>

    <div class="amazon-header-right-section">
      <div class="account-menu header-link">
        <a class="account-link" href="#" onclick="return false;">
          <span class="account-greeting js-account-greeting">Bonjour, Identifiez-vous</span>
          <span class="account-title">Compte et listes</span>
          <span class="caret caret-down"></span>
          <span class="caret caret-up"></span>
        </a>
        <div class="account-dropdown">
          <div class="p-3">
            <button class="button-primary w-full py-2 rounded js-open-login">Identifiez-vous</button>
            <div class="text-center text-sm mt-2">Nouveau client ? <a href="#" class="link-primary js-open-signup">Commencer ici.</a></div>
          </div>
        </div>
      </div>

      <a class="orders-link header-link" href="orders.html">
        <span class="returns-text">Retours</span>
        <span class="orders-text">& Commandes</span>
      </a>

      <a class="cart-link header-link" href="checkout.html">
        <img class="cart-icon" src="images/icons/cart-icon.png">
        <div class="cart-quantity js-cart-quantity">0</div>
        <div class="cart-text">Panier</div>
      </a>
    </div>
  `;
}

function modalsTemplate() {
  return `
  <div class="modal js-login-modal hidden">
    <div class="modal-content">
      <div class="modal-header">
        <h3 class="modal-title">Connexion</h3>
        <button class="modal-close js-close-login">×</button>
      </div>
      <div class="modal-body">
        <form class="js-login-form">
          <label class="form-label">Adresse e‑mail</label>
          <input type="email" required class="form-input js-login-email">
          <label class="form-label mt-2">Mot de passe</label>
          <input type="password" required class="form-input js-login-password">
          <button class="button-primary w-full py-2 rounded mt-3">Se connecter</button>
          <div class="text-center text-sm mt-2">Nouveau client ? <a href="#" class="link-primary js-switch-to-signup">Créer un compte</a></div>
          <div class="text-center mt-3">
            <button type="button" class="google-btn js-google-signin">Continuer avec Google</button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <div class="modal js-signup-modal hidden">
    <div class="modal-content">
      <div class="modal-header">
        <h3 class="modal-title">Créer un compte</h3>
        <button class="modal-close js-close-signup">×</button>
      </div>
      <div class="modal-body">
        <form class="js-signup-form">
          <div class="grid-2">
            <div>
              <label class="form-label">Nom</label>
              <input required class="form-input js-su-lastname">
            </div>
            <div>
              <label class="form-label">Prénom</label>
              <input required class="form-input js-su-firstname">
            </div>
          </div>
          <label class="form-label mt-2">Ville</label>
          <select class="form-input js-su-city" required></select>
          <label class="form-label mt-2 js-su-area-label">Commune / Quartier</label>
          <select class="form-input js-su-area" required></select>
          <label class="form-label mt-2">Téléphone</label>
          <input type="tel" class="form-input js-su-phone" required>
          <label class="form-label mt-2">Adresse e‑mail</label>
          <input type="email" class="form-input js-su-email" required>
          <div class="grid-2 mt-2">
            <div>
              <label class="form-label">Mot de passe</label>
              <input type="password" class="form-input js-su-password" required minlength="6">
            </div>
            <div>
              <label class="form-label">Confirmez le mot de passe</label>
              <input type="password" class="form-input js-su-confirm" required minlength="6">
            </div>
          </div>
          <div class="text-red-600 text-sm mt-2 js-su-error hidden"></div>
          <button class="button-primary w-full py-2 rounded mt-3">Créer mon compte</button>
          <div class="text-center mt-3">
            <button type="button" class="google-btn js-google-signup">Créer avec Google</button>
          </div>
          <div class="text-center text-sm mt-2">Déjà inscrit ? <a href="#" class="link-primary js-switch-to-login">Se connecter</a></div>
        </form>
      </div>
    </div>
  </div>`;
}

function updateCartBadge() {
  try {
    const el = document.querySelector('.js-cart-quantity');
    if (!el) return;
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const qty = Array.isArray(cart) ? cart.reduce((s, it) => s + (it.quantity || 0), 0) : 0;
    el.textContent = qty;
  } catch {}
}

function ensureAuthModals() {
  if (!document.querySelector('.js-login-modal')) {
    const wrap = document.createElement('div');
    wrap.innerHTML = modalsTemplate();
    document.body.appendChild(wrap);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.amazon-header');
  if (header) header.innerHTML = headerTemplate();
  ensureAuthModals();
  updateCartBadge();
});


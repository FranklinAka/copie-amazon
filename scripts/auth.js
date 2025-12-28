// auth.js — commentaires FR
import { ciLocations } from './data/ci-locations.js';

function qs(sel, root = document) { return root.querySelector(sel); }
function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

function show(el) { if (el) el.classList.remove('hidden'); }
function hide(el) { if (el) el.classList.add('hidden'); }

function populateCities(select) {
  if (!select) return;
  select.innerHTML = `<option value="" disabled selected>Choisir une ville</option>` +
    ciLocations.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
}

function refreshArea(cityName, areaSelect, areaLabel) {
  if (!areaSelect || !areaLabel) return;
  areaSelect.innerHTML = '';
  const entry = ciLocations.find(c => c.name === cityName);
  if (!entry) return;
  const isAbidjan = entry.name.toLowerCase() === 'abidjan';
  areaLabel.textContent = isAbidjan ? 'Commune' : 'Quartier';
  const list = isAbidjan ? (entry.communes || []) : (entry.quartiers || []);
  areaSelect.innerHTML = list.map(v => `<option value="${v}">${v}</option>`).join('');
}

function getUsers() {
  try { return JSON.parse(localStorage.getItem('users')) || []; } catch { return []; }
}
function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}
function setCurrentUser(user) {
  localStorage.setItem('currentUser', JSON.stringify(user));
  const greet = qs('.js-account-greeting');
  if (greet && user) {
    greet.textContent = `Bonjour, ${user.firstName || 'Client'}`;
  }
}
function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('currentUser')); } catch { return null; }
}

function initAuth() {
  // Dropdown open buttons
  qsa('.js-open-login').forEach(btn => btn.addEventListener('click', () => show(qs('.js-login-modal'))));
  qsa('.js-open-signup').forEach(btn => btn.addEventListener('click', () => {
    const modal = qs('.js-signup-modal');
    show(modal);
    modal?.querySelector('.modal-body')?.scrollTo?.({ top: 0, behavior: 'smooth' });
    qs('.js-su-lastname', modal)?.focus?.();
  }));

  // Close buttons
  const lm = qs('.js-login-modal');
  const sm = qs('.js-signup-modal');
  if (lm) qsa('.js-close-login', lm).forEach(btn => btn.addEventListener('click', () => hide(lm)));
  if (sm) qsa('.js-close-signup', sm).forEach(btn => btn.addEventListener('click', () => hide(sm)));

  // Switch links
  if (lm) qs('.js-switch-to-signup', lm)?.addEventListener('click', (e) => {
    e.preventDefault();
    hide(lm);
    show(sm);
    sm?.querySelector('.modal-body')?.scrollTo?.({ top: 0, behavior: 'smooth' });
    qs('.js-su-lastname', sm)?.focus?.();
  });
  if (sm) qs('.js-switch-to-login', sm)?.addEventListener('click', (e) => { e.preventDefault(); hide(sm); show(lm); });

  // Close when clicking outside modal content
  if (lm) lm.addEventListener('click', (e) => { if (e.target === lm) hide(lm); });
  if (sm) sm.addEventListener('click', (e) => { if (e.target === sm) hide(sm); });

  // Close with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { hide(lm); hide(sm); }
  });

  // Signup form
  if (sm) {
    const citySel = qs('.js-su-city', sm);
    const areaSel = qs('.js-su-area', sm);
    const areaLabel = qs('.js-su-area-label', sm);
    populateCities(citySel);
    citySel?.addEventListener('change', () => refreshArea(citySel.value, areaSel, areaLabel));

    qs('.js-signup-form', sm)?.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {
        lastName: qs('.js-su-lastname', sm)?.value?.trim(),
        firstName: qs('.js-su-firstname', sm)?.value?.trim(),
        city: qs('.js-su-city', sm)?.value,
        area: qs('.js-su-area', sm)?.value,
        phone: qs('.js-su-phone', sm)?.value?.trim(),
        email: qs('.js-su-email', sm)?.value?.trim(),
        password: qs('.js-su-password', sm)?.value || ''
      };
      const confirm = qs('.js-su-confirm', sm)?.value || '';
      const err = qs('.js-su-error', sm);
      hide(err);
      // Basic validation
      if (!data.lastName || !data.firstName || !data.city || !data.area || !data.phone || !data.email) {
        if (err) { err.textContent = 'Un compte existe déjà avec cet e-mail.'; show(err); }
        return;
      }
      if (data.password.length < 6) {
        if (err) { err.textContent = 'Un compte existe déjà avec cet e-mail.'; show(err); }
        return;
      }
      if (data.password !== confirm) {
        if (err) { err.textContent = 'Un compte existe déjà avec cet e-mail.'; show(err); }
        return;
      }
      const users = getUsers();
      if (users.some(u => (u.email||'').toLowerCase() === data.email.toLowerCase())) {
        if (err) { err.textContent = 'Un compte existe déjà avec cet e-mail.'; show(err); }
        return;
      }
      users.push({ ...data, firstName: data.firstName });
      saveUsers(users);
      setCurrentUser({ firstName: data.firstName, email: data.email });
      hide(sm);
    });
    // Google button placeholder
    qs('.js-google-signup', sm)?.addEventListener('click', () => alert('Google OAuth non configuré dans ce projet démo.'));
  }

  // Login form
  if (lm) {
    qs('.js-login-form', lm)?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = qs('.js-login-email', lm)?.value?.trim();
      const pass = qs('.js-login-password', lm)?.value || '';
      const user = getUsers().find(u => (u.email||'').toLowerCase() === (email||'').toLowerCase());
      if (!user || user.password !== pass) {
        alert('Identifiants invalides.');
        return;
      }
      setCurrentUser(user);
      hide(lm);
    });
    qs('.js-google-signin', lm)?.addEventListener('click', () => alert('Google OAuth non configuré dans ce projet démo.'));
  }

  // Greeting
  const current = getCurrentUser();
  if (current) setCurrentUser(current);
}

// Important: wait for DOMContentLoaded so header.js can finish
// re-rendering the header before we bind click handlers. This avoids
// losing listeners when the header markup is replaced on load.
document.addEventListener('DOMContentLoaded', initAuth);


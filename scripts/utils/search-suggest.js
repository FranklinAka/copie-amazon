import { products, loadProducts, loadProductsFetch } from '../../data/products.js';

function escapeHtml(str) {
  return String(str).replace(/[&<>"])/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]||c));
}

function highlight(text, query) {
  const q = query.trim();
  if (!q) return escapeHtml(text);
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i === -1) return escapeHtml(text);
  const before = escapeHtml(text.slice(0, i));
  const match = escapeHtml(text.slice(i, i + q.length));
  const after = escapeHtml(text.slice(i + q.length));
  return `${before}<span class="search-highlight">${match}</span>${after}`;
}

async function ensureProductsLoaded() {
  if (Array.isArray(products) && products.length) return;
  try {
    await loadProductsFetch();
  } catch (_) {
    await new Promise((resolve) => loadProducts(resolve));
  }
}

export function attachSearchSuggestions({ onSelect }) {
  const input = document.querySelector('.search-bar');
  if (!input) return;

  const container = document.createElement('div');
  container.className = 'search-suggestions hidden';
  document.body.appendChild(container);

  function position() {
    const r = input.getBoundingClientRect();
    container.style.position = 'absolute';
    container.style.left = `${Math.round(r.left + window.scrollX)}px`;
    container.style.top = `${Math.round(r.bottom + window.scrollY)}px`;
    container.style.width = `${Math.round(r.width)}px`;
    container.style.zIndex = 1000;
  }

  function show() { container.classList.remove('hidden'); }
  function hide() { container.classList.add('hidden'); }

  let lastQuery = '';
  let pending = 0;
  async function update() {
    const q = (input.value || '').trim();
    lastQuery = q;
    if (!q) { hide(); return; }
    const ticket = ++pending;
    await ensureProductsLoaded();
    if (ticket !== pending) return; // stale

    const list = (products || []);
    const suggestions = [];
    const ql = q.toLowerCase();
    for (const p of list) {
      const name = String(p.name || '');
      const nameMatch = name.toLowerCase().includes(ql);
      const kwMatch = Array.isArray(p.keywords) && p.keywords.some(k => String(k).toLowerCase().includes(ql));
      if (nameMatch || kwMatch) {
        suggestions.push(name);
      }
      if (suggestions.length >= 10) break;
    }

    if (!suggestions.length) { hide(); return; }

    position();
    container.innerHTML = suggestions
      .map(s => `<div class="suggestion-item" data-q="${escapeHtml(s)}">${highlight(s,q)}</div>`)
      .join('');
    show();

    container.querySelectorAll('.suggestion-item').forEach(el => {
      el.addEventListener('click', () => {
        const text = el.getAttribute('data-q') || '';
        input.value = text;
        hide();
        if (onSelect) onSelect(text);
      });
    });
  }

  let debounce;
  input.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(update, 120);
  });
  input.addEventListener('focus', () => {
    if ((input.value || '').trim()) update();
  });
  window.addEventListener('resize', () => { if (!container.classList.contains('hidden')) position(); });
  window.addEventListener('scroll', () => { if (!container.classList.contains('hidden')) position(); }, true);
  document.addEventListener('click', (e) => {
    if (e.target === input || container.contains(e.target)) return;
    hide();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  });
}


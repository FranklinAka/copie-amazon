// Client API Admin (intégration progressive).
// Par défaut, les fonctions retombent sur des données locales (mock)
// afin que le front actuel continue de fonctionner sans dépendre d'un backend.

const CONFIG = {
  MODE: 'mock', // 'mock' | 'api' (passer à 'api' quand l'API est en place)
  BASE_URL: '/api/admin'
};

async function http(method, path, body) {
  const res = await fetch(CONFIG.BASE_URL + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include'
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const ct = res.headers.get('content-type') || '';
  return ct.includes('application/json') ? res.json() : res.text();
}

// SIMULATIONS (MOCKS)
async function mockListProducts() {
  // reuse local JSON for now
  const res = await fetch('backend/products.json');
  return res.json();
}

export const AdminClient = {
  async listProducts(params = {}) {
    if (CONFIG.MODE === 'api') return http('GET', '/products'); // TODO: ajouter pagination/recherche via params
    return mockListProducts();
  },
  async createProduct(payload) {
    if (CONFIG.MODE === 'api') return http('POST', '/products', payload);
    throw new Error('Not available in mock mode');
  },
  async updateProduct(id, payload) {
    if (CONFIG.MODE === 'api') return http('PUT', `/products/${id}`, payload);
    throw new Error('Not available in mock mode');
  },
  async deleteProduct(id) {
    if (CONFIG.MODE === 'api') return http('DELETE', `/products/${id}`);
    throw new Error('Not available in mock mode');
  }
};

export default AdminClient;

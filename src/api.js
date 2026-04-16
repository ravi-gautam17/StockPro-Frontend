/**
 * HTTP client for the StockPro monolith.
 * Uses relative /api so Vite dev proxy forwards to Spring Boot (:8080).
 * In production, serve the SPA from the same host or set VITE_API_BASE.
 */
const base =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE) || '';

function getToken() {
  return localStorage.getItem('stockpro_token');
}

export function setToken(t) {
  if (t) localStorage.setItem('stockpro_token', t);
  else localStorage.removeItem('stockpro_token');
}

export async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  const res = await fetch(`${base}${path}`, { ...options, headers });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text || res.statusText };
  }
  if (res.status === 401 && !path.includes('/auth/login')) {
    setToken(null);
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    const msg = data?.message || res.statusText || 'Request failed';
    throw new Error(msg);
  }
  return data;
}

export const authApi = {
  login: (email, password) =>
    api('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => api('/api/v1/auth/me'),
};

export const productsApi = {
  list: (search) => {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    return api(`/api/v1/products${q}`);
  },
  get: (id) => api(`/api/v1/products/${id}`),
  create: (body) =>
    api('/api/v1/products', { method: 'POST', body: JSON.stringify(body) }),
};

export const warehousesApi = {
  list: () => api('/api/v1/warehouses'),
  stock: (id) => api(`/api/v1/warehouses/${id}/stock`),
};

export const poApi = {
  list: () => api('/api/v1/purchase-orders'),
  create: (body) =>
    api('/api/v1/purchase-orders', { method: 'POST', body: JSON.stringify(body) }),
  submit: (id) =>
    api(`/api/v1/purchase-orders/${id}/submit`, { method: 'POST' }),
  approve: (id) =>
    api(`/api/v1/purchase-orders/${id}/approve`, { method: 'POST' }),
  receive: (id, lineMap) =>
    api(`/api/v1/purchase-orders/${id}/receive`, {
      method: 'POST',
      body: JSON.stringify(lineMap),
    }),
};

export const alertsApi = {
  mine: () => api('/api/v1/alerts/mine'),
  ack: (id) =>
    api(`/api/v1/alerts/${id}/acknowledge`, { method: 'POST' }),
};

export const reportsApi = {
  valuation: () => api('/api/v1/reports/valuation'),
};

export const suppliersApi = {
  list: (params = {}) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set('q', params.q);
    if (params.city) sp.set('city', params.city);
    if (params.country) sp.set('country', params.country);
    const q = sp.toString();
    return api(`/api/v1/suppliers${q ? `?${q}` : ''}`);
  },
};

export const stockApi = {
  movements: (params = {}) => {
    const sp = new URLSearchParams();
    if (params.warehouseId) sp.set('warehouseId', params.warehouseId);
    if (params.productId) sp.set('productId', params.productId);
    const q = sp.toString();
    return api(`/api/v1/stock/movements${q ? `?${q}` : ''}`);
  },
  recordMovement: (body) =>
    api('/api/v1/stock/movements', { method: 'POST', body: JSON.stringify(body) }),
  transfer: (body) =>
    api('/api/v1/stock/transfer', { method: 'POST', body: JSON.stringify(body) }),
};

export const usersApi = {
  list: () => api('/api/v1/users'),
  create: (body) => api('/api/v1/users', { method: 'POST', body: JSON.stringify(body) }),
  deactivate: (id) => api(`/api/v1/users/${id}/deactivate`, { method: 'POST' }),
  getWarehouseAssignments: (userId) => api(`/api/v1/users/${userId}/warehouse-assignments`),
  putWarehouseAssignments: (userId, warehouseIds) =>
    api(`/api/v1/users/${userId}/warehouse-assignments`, {
      method: 'PUT',
      body: JSON.stringify(warehouseIds),
    }),
};

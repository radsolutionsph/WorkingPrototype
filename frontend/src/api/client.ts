const BASE = (import.meta.env.VITE_API_URL ?? '') + '/api';
const TOKEN_KEY = 'wp_auth_token';

export const authStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

let on401: (() => void) | null = null;
export const setOn401 = (fn: () => void) => { on401 = fn; };

async function req<T>(path: string, opts?: RequestInit): Promise<T> {
  const token = authStore.get();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(opts?.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  if (res.status === 401) {
    authStore.clear();
    on401?.();
    const body = await res.json().catch(() => ({ message: 'Unauthorized' }));
    throw new Error(body.message || 'Unauthorized');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(body.message || `Error ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

const q = (params?: Record<string, string | number | boolean | undefined>) => {
  if (!params) return '';
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params))
    if (v !== undefined && v !== '') p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : '';
};

// Products
export const productApi = {
  list:       (p?: Record<string, string>) => req<any[]>(`/products${q(p)}`),
  get:        (id: number)                 => req<any>(`/products/${id}`),
  create:     (d: any)                     => req<any>('/products', { method: 'POST', body: JSON.stringify(d) }),
  update:     (id: number, d: any)         => req<any>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  delete:     (id: number)                 => req<any>(`/products/${id}`, { method: 'DELETE' }),
  categories: ()                           => req<string[]>('/products/meta/categories'),
};

// Customers
export const customerApi = {
  list:   (p?: Record<string, string>) => req<any[]>(`/customers${q(p)}`),
  get:    (id: number)                 => req<any>(`/customers/${id}`),
  create: (d: any)                     => req<any>('/customers', { method: 'POST', body: JSON.stringify(d) }),
  update: (id: number, d: any)         => req<any>(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  delete: (id: number)                 => req<any>(`/customers/${id}`, { method: 'DELETE' }),
};

// Invoices
export const invoiceApi = {
  list:         (p?: Record<string, string>) => req<any[]>(`/invoices${q(p)}`),
  get:          (id: number)                 => req<any>(`/invoices/${id}`),
  create:       (d: any)                     => req<any>('/invoices', { method: 'POST', body: JSON.stringify(d) }),
  updateStatus: (id: number, status: string) => req<any>(`/invoices/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  delete:       (id: number)                 => req<any>(`/invoices/${id}`, { method: 'DELETE' }),
};

// Stock
export const stockApi = {
  list:   (p?: Record<string, string>) => req<any[]>(`/stock${q(p)}`),
  create: (d: any)                     => req<any>('/stock', { method: 'POST', body: JSON.stringify(d) }),
};

// Suppliers
export const supplierApi = {
  list:   (p?: Record<string, string>) => req<any[]>(`/suppliers${q(p)}`),
  get:    (id: number)                 => req<any>(`/suppliers/${id}`),
  create: (d: any)                     => req<any>('/suppliers', { method: 'POST', body: JSON.stringify(d) }),
  update: (id: number, d: any)         => req<any>(`/suppliers/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  toggle: (id: number)                 => req<any>(`/suppliers/${id}/toggle`, { method: 'PATCH' }),
  delete: (id: number)                 => req<any>(`/suppliers/${id}`, { method: 'DELETE' }),
};

// Purchase Orders
export const poApi = {
  list:         (p?: Record<string, string>) => req<any[]>(`/purchase-orders${q(p)}`),
  get:          (id: number)                 => req<any>(`/purchase-orders/${id}`),
  create:       (d: any)                     => req<any>('/purchase-orders', { method: 'POST', body: JSON.stringify(d) }),
  updateStatus: (id: number, status: string) => req<any>(`/purchase-orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  receive:      (id: number, d: any)         => req<any>(`/purchase-orders/${id}/receive`, { method: 'POST', body: JSON.stringify(d) }),
  delete:       (id: number)                 => req<any>(`/purchase-orders/${id}`, { method: 'DELETE' }),
};

// Expenses
export const expenseApi = {
  list:       (p?: Record<string, string>) => req<any[]>(`/expenses${q(p)}`),
  create:     (d: any)                     => req<any>('/expenses', { method: 'POST', body: JSON.stringify(d) }),
  update:     (id: number, d: any)         => req<any>(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  delete:     (id: number)                 => req<any>(`/expenses/${id}`, { method: 'DELETE' }),
  categories: ()                           => req<string[]>('/expenses/categories'),
};

// Users
export const userApi = {
  list:   (p?: Record<string, string>) => req<any[]>(`/users${q(p)}`),
  get:    (id: number)                 => req<any>(`/users/${id}`),
  create: (d: any)                     => req<any>('/users', { method: 'POST', body: JSON.stringify(d) }),
  update: (id: number, d: any)         => req<any>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  toggle: (id: number)                 => req<any>(`/users/${id}/toggle`, { method: 'PATCH' }),
  delete: (id: number)                 => req<any>(`/users/${id}`, { method: 'DELETE' }),
};

// Auth
export const authApi = {
  login:          (username: string, password: string) => req<{ token: string; expires_at: string; user: any }>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  logout:         () => req<any>('/auth/logout', { method: 'POST' }),
  me:             () => req<any>('/auth/me'),
  changePassword: (currentPassword: string, newPassword: string) => req<any>('/auth/change-password', { method: 'POST', body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }) }),
};

// Reports
export const reportApi = {
  dashboard:          () => req<any>('/reports/dashboard'),
  revenue:            () => req<any[]>('/reports/revenue'),
  topProducts:        () => req<any[]>('/reports/top-products'),
  topCustomers:       () => req<any[]>('/reports/top-customers'),
  inventoryValuation: () => req<any[]>('/reports/inventory-valuation'),
  finance:            () => req<any>('/reports/finance'),
  expensesByCategory: () => req<any[]>('/reports/expenses-by-category'),
  monthlyPnl:         () => req<any[]>('/reports/monthly-pnl'),
};

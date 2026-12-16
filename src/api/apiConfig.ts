// Backend origin, e.g. https://dotmarket-api.onrender.com. Empty by default so
// requests stay relative and the vite dev proxy / nginx keep routing them.
export const BACKEND_URL: string = (import.meta.env.VITE_BACKEND_URL ?? '').replace(/\/+$/, '');
export const API_BASE_URL = `${BACKEND_URL}/api`;
export const API_TIMEOUT: number = 10000;
// GETs get a longer per-attempt timeout plus retries, so a cold Render
// wake-up (~50s) loads the page instead of failing: 3 x 30s + 1s + 2s ≈ 93s max.
export const API_GET_TIMEOUT: number = 30000;
export const API_GET_MAX_RETRIES: number = 2;
export const API_RETRY_BASE_DELAY_MS: number = 1000;
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  ME: '/auth/me',

  // Products
  PRODUCTS: '/products',
  PRODUCT_STATS: '/products/stats',
  PRODUCT_BY_ID: (pid: number) => `/products/${pid}`,

  // Orders
  ORDERS: '/orders',
  ORDERS_BY_CURRENT_USER: `/orders/privet`,
  ORDER_BY_ID: (oid: number) => `/orders/${oid}`,

  // Categories
  CATEGORIES: '/categories',
  CATEGORIES_TREE: '/categories/tree',
  CATEGORY_BY_ID: (cid: number) => `/categories/${cid}`,

  // Admin
  ADMIN_USERS: '/users',
  ADMIN_UPDATE_ROLE: (uid: number) => `/users/${uid}/role`,
};
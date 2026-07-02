import axios from 'axios';

/**
 * Axios instance configured with the API base URL and auth interceptors.
 *
 * Base URL resolution:
 *  - VITE_API_URL env var when set (dev: http://localhost:5000)
 *  - Empty string in production builds (same-origin)
 *  - Localhost fallback only in dev (PROD-guarded)
 */
const BASE_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.PROD ? '' : 'http://localhost:5000');

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor: attach Bearer token ──────────────────────────
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor: handle 401 (except auth endpoints) ──────────
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const requestUrl = error.config?.url || '';

      // Do NOT redirect when the failing request is login or register —
      // surface the inline error instead (fullstack auth contract rule 6).
      const isAuthEndpoint =
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/register');

      if (!isAuthEndpoint) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUser');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export default client;

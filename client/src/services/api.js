import axios from 'axios';
import { TOKEN_KEY } from '../utils/constants';

/**
 * The one Axios instance the whole app uses.
 * - Base URL: empty in development (Vite proxies /api), the API's URL in production.
 * - Attaches the JWT from storage to every request.
 * - Normalises errors so components always get a readable `message`.
 */
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

/** "Remember me" keeps the token in localStorage; otherwise it ends with the browser session. */
export function setToken(token, remember = false) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED' ? 'The server took too long to respond.' : null) ||
      (!error.response ? 'Cannot reach the server. Check your connection.' : 'Something went wrong.');

    // An expired or invalid session: clear it and let AuthContext react (Phase 7).
    if (status === 401 && getToken()) {
      clearToken();
      window.dispatchEvent(new Event('auth:logout'));
    }

    return Promise.reject({
      status,
      message,
      errors: error.response?.data?.errors,
      data: error.response?.data,
    });
  }
);

export default api;

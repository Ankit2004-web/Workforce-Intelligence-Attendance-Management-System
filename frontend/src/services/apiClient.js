import axios from 'axios';
import { AUTH_SESSION_KEY, clearAuthSession } from './authSession';
import { ROUTES } from '../routes/routeConfig';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

function getStoredToken() {
  try {
    const stored = localStorage.getItem(AUTH_SESSION_KEY);
    if (!stored) {
      return null;
    }

    const session = JSON.parse(stored);
    return session?.token ?? null;
  } catch {
    return null;
  }
}

function isLoginRoute(pathname) {
  return pathname === ROUTES.LOGIN || pathname.startsWith('/login') || pathname.includes('/login');
}

function isAuthRequest(url = '') {
  return url.includes('/api/auth/login')
    || url.includes('/api/auth/refresh')
    || url.includes('/api/auth/google')
    || url.includes('/api/auth/microsoft');
}

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url ?? '';

    if (error.response?.status === 401 && !isAuthRequest(requestUrl)) {
      clearAuthSession();

      if (!isLoginRoute(window.location.pathname)) {
        window.location.assign(ROUTES.LOGIN);
      }
    }

    return Promise.reject(error);
  },
);

export function get(url, config) {
  return apiClient.get(url, config);
}

export function post(url, data, config) {
  return apiClient.post(url, data, config);
}

export function put(url, data, config) {
  return apiClient.put(url, data, config);
}

export function patch(url, data, config) {
  return apiClient.patch(url, data, config);
}

export function del(url, config) {
  return apiClient.delete(url, config);
}

export { del as delete };

export default apiClient;

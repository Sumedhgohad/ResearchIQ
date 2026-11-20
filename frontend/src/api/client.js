import axios from 'axios';

// When running in dev, if VITE_API_BASE_URL points to localhost/127.0.0.1 without CORS headers,
// use relative path '' so requests route through Vite's dev server reverse proxy (same-origin).
// If an external host or production URL is supplied, use it directly.
const envUrl = import.meta.env.VITE_API_BASE_URL;
const isLocalhost = envUrl && (/(localhost|127\.0\.0\.1)(:\d+)?/i.test(envUrl));

export const API_BASE_URL = isLocalhost && import.meta.env.DEV ? '' : (envUrl || '');

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor to attach JWT token if present
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('researchiq_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for consistent error extraction
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'An unexpected error occurred';
    if (error.response?.data?.detail) {
      if (typeof error.response.data.detail === 'string') {
        message = error.response.data.detail;
      } else if (Array.isArray(error.response.data.detail)) {
        message = error.response.data.detail.map((d) => d.msg || d.message).join(', ');
      }
    } else if (error.response?.status === 401) {
      message = 'Invalid email or password';
    } else if (error.message) {
      message = error.message;
    }
    const err = new Error(message);
    if (error.response?.status) {
      err.status = error.response.status;
    }
    return Promise.reject(err);
  }
);

export default apiClient;

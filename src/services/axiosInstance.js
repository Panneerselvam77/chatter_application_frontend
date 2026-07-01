// src/services/axiosInstance.js
import axios from 'axios';
import { store } from '../store/store.js';
import { clearCredentials } from '../store/slices/authSlice.js';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,   // send HttpOnly cookies automatically
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request Interceptor ────────────────────────────────────────────────────────
// Attaches the JWT Bearer token from the Redux store if available.
// The HttpOnly cookie is sent automatically by `withCredentials: true`.
axiosInstance.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ───────────────────────────────────────────────────────
// Handle 401 globally: clear Redux auth state so the app redirects to login.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Don't dispatch for the login/register endpoints themselves
      const url = error.config?.url || '';
      const isAuthRoute = url.includes('/auth/login') || url.includes('/auth/register');

      if (!isAuthRoute) {
        store.dispatch(clearCredentials());
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

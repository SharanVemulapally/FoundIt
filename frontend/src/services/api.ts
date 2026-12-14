import axios from 'axios';

const API_BASE_URL =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL ||
  'http://localhost:8000';

/**
 * Centralized Axios instance prepared for Django REST Framework integration.
 * Automatically attaches stored auth tokens when communicating with the backend.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('foundit_auth_token') : null;
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

/**
 * Tracks whether the app is operating on local sample demonstration data
 * because the Django REST Framework backend is not currently connected.
 */
export const API_CONFIG = {
  baseUrl: API_BASE_URL,
  useDemoFallback: false,
};

import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import {
  API_BASE_URL,
  API_TIMEOUT,
  API_GET_TIMEOUT,
  API_GET_MAX_RETRIES,
  API_RETRY_BASE_DELAY_MS
} from './apiConfig';

// Retry attempts already made for this request (set by the response interceptor).
type RetryableConfig = InternalAxiosRequestConfig & { retryCount?: number };

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

const isGet = (config: InternalAxiosRequestConfig) =>
  (config.method ?? 'get').toLowerCase() === 'get';

// Only idempotent GETs that never got a response (timeout / network error),
// and were not cancelled, are safe to retry.
const shouldRetry = (error: AxiosError, config?: RetryableConfig): config is RetryableConfig =>
  !!config &&
  !error.response &&
  !axios.isCancel(error) &&
  isGet(config) &&
  (config.retryCount ?? 0) < API_GET_MAX_RETRIES;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Add JWT token and the per-method timeout to every request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Keep any timeout set explicitly on the request
    if (!config.timeout) {
      config.timeout = isGet(config) ? API_GET_TIMEOUT : API_TIMEOUT;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle errors globally
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableConfig | undefined;
    if (shouldRetry(error, config)) {
      config.retryCount = (config.retryCount ?? 0) + 1;
      // Backoff: 1s, 2s, 4s...
      await wait(API_RETRY_BASE_DELAY_MS * 2 ** (config.retryCount - 1));
      return axiosInstance(config);
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
     if (error.response?.status === 403) {
      console.error('Access denied');
    }

    if (error.response?.status === 500) {
      console.error('Server error');
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

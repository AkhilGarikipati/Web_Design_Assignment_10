import axios from 'axios';

/** Base URL of the Node.js API (the Assignment 8 backend). Override with VITE_API_URL in .env. */
export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

/**
 * Shared Axios instance used for every API request.
 *
 * Session management: the API keeps the session on the server and identifies the
 * browser by the httpOnly "jobportal.sid" cookie it sets on login. Because the React
 * app and the API run on different origins, `withCredentials: true` is required so the
 * browser stores that cookie and sends it back with every request.
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 10000,
});

// Requests where a 401 is a normal answer (wrong password / not logged in yet),
// not a sign that an existing session has expired.
const AUTH_ENDPOINTS = ['/user/login', '/user/session'];

let sessionExpiredHandler = null;

/**
 * Registers the function to call when the API rejects a request with 401
 * (session expired, logged out in another tab, ...). Returns an unsubscribe function.
 * The Redux store registers a handler that dispatches `sessionExpired()` (see store/index.js).
 */
export function onSessionExpired(handler) {
  sessionExpiredHandler = handler;
  return () => {
    if (sessionExpiredHandler === handler) sessionExpiredHandler = null;
  };
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthEndpoint = AUTH_ENDPOINTS.includes(error.config?.url);
    if (error.response?.status === 401 && !isAuthEndpoint) sessionExpiredHandler?.();
    return Promise.reject(error);
  }
);

/** True when the request was cancelled (e.g. the component unmounted). */
export const isRequestCancelled = (error) => axios.isCancel(error);

/** Turns an Axios error into a message that can be shown to the user. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error.response) {
    const { data } = error.response;
    if (Array.isArray(data?.details) && data.details.length) return data.details.join(' ');
    if (typeof data?.error === 'string') return data.error;
    return fallback;
  }
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  if (error.request) return `Cannot reach the server at ${API_BASE_URL}. Make sure the backend is running.`;
  return fallback;
}

/** Absolute URL for a file served by the API, e.g. "/images/abc.png". */
export const toApiUrl = (path) => `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

export default apiClient;

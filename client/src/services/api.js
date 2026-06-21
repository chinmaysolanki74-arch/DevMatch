/**
 * API Service (Axios Instance)
 * ==============================
 * Centralized HTTP client with authentication and error handling.
 * All API calls go through this instance to ensure consistent behavior:
 * - Automatic Clerk JWT token attachment
 * - Consistent error format
 * - Response data unwrapping
 */

import axios from 'axios';

/** Base URL from environment variables */
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Configured Axios instance for all API requests.
 */
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // 15 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor: Attach Clerk authentication token.
 * The token getter is registered by the ClerkProvider wrapper
 * so it's available globally for all API calls.
 */
api.interceptors.request.use(
  async (config) => {
    // window.__clerkGetToken is set by our ClerkProviderWrapper
    const getToken = window.__clerkGetToken;
    if (getToken) {
      try {
        const token = await getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        // Token fetch failed - proceed without auth (will get 401)
        console.warn('Failed to get auth token:', error);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response Interceptor: Unwrap successful responses and normalize errors.
 * - Success: Returns response.data directly (no need for .data.data)
 * - Error: Returns a consistent { message, statusCode } object
 */
api.interceptors.response.use(
  (response) => response.data, // Unwrap to just the data payload
  (error) => {
    // Build a consistent error object
    const normalizedError = {
      message:
        error.response?.data?.message ||
        error.message ||
        'An unexpected error occurred',
      statusCode: error.response?.status || 500,
      errors: error.response?.data?.errors || [],
    };

    // Log non-auth errors for debugging
    if (normalizedError.statusCode !== 401) {
      console.error(`[API Error] ${normalizedError.statusCode}: ${normalizedError.message}`);
    }

    return Promise.reject(normalizedError);
  }
);

export default api;

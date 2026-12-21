const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_STORAGE_KEY = 'homesync_token';

let onUnauthorizedCallback = null;

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function setUnauthorizedHandler(callback) {
  onUnauthorizedCallback = callback;
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, config);
  } catch {
    throw new Error('Unable to reach HomeSync API. Ensure the backend server is running on port 5000.');
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    // If an authenticated session expires, notify AuthProvider so it redirects to Login.
    const isAuthAttempt = path.startsWith('/auth/login') || path.startsWith('/auth/register');
    if (response.status === 401 && !isAuthAttempt && onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }

    const detailText = Array.isArray(payload?.details)
      ? payload.details.map((d) => `${d.field}: ${d.message}`).join('; ')
      : '';
    const message = detailText
      ? `${payload.message} (${detailText})`
      : payload?.message || `Request failed with status ${response.status}`;

    const err = new Error(message);
    err.status = response.status;
    err.details = payload?.details;
    throw err;
  }

  return payload;
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  del: (path) => request(path, { method: 'DELETE' }),
};

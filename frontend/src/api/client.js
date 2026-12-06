// Thin wrapper around fetch: adds the token, turns errors into ApiError,
// and logs the user out if the server says the session is no longer valid.

const BASE_URL = import.meta.env.VITE_API_URL || '/api';
export const TOKEN_KEY = 'storerate_token';

export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

function buildUrl(path, params) {
  const url = new URL(BASE_URL + path, window.location.origin);
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}

export async function api(path, { method = 'GET', body, params } = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  let res;
  try {
    res = await fetch(buildUrl(path, params), {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is the backend running?');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // An expired or invalid token anywhere except the login form ends the session.
    if (res.status === 401 && token && !path.startsWith('/auth/login')) {
      window.dispatchEvent(new Event('auth:expired'));
    }
    throw new ApiError(res.status, data.message || 'Request failed', data.fields);
  }
  return data;
}

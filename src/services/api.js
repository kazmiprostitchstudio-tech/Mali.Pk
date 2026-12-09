const API_URL = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '');
let accessToken = null;
let refreshPromise = null;

export function setAccessToken(token) {
  accessToken = token || null;
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include'
    }).then(async (response) => {
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setAccessToken(null);
        return null;
      }
      setAccessToken(result.data?.accessToken);
      return result.data || null;
    }).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function restoreSession() {
  return refreshAccessToken();
}

export async function api(path, options = {}, canRefresh = true) {
  const headers = new Headers(options.headers || {});
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include'
  });

  if (response.status === 401 && canRefresh && !path.startsWith('/auth/')) {
    const refreshedSession = await refreshAccessToken();
    if (refreshedSession?.accessToken) return api(path, options, false);
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.errorDetail || result.message || `Request failed (${response.status}).`);
  return result.data;
}

export function jsonBody(value) {
  return JSON.stringify(value);
}
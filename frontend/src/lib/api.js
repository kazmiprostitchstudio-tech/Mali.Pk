function resolveApiUrl(configuredUrl) {
  const value = configuredUrl?.trim().replace(/\/+$/, '')
  if (!value) return '/api/v1'
  return /\/api\/v1$/i.test(value) ? value : `${value}/api/v1`
}

const API_URL = resolveApiUrl(import.meta.env.VITE_API_URL)
let accessToken = null
let refreshPromise = null

export function getAccessToken() {
  return accessToken
}

export function setAccessToken(token) {
  accessToken = token || null
}

function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include'
    }).then(async (response) => {
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        setAccessToken(null)
        return null
      }
      setAccessToken(result.data.accessToken)
      return result.data ?? { message: result.message }
    }).finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

export async function restoreSession() {
  if (getAccessToken()) return api('/auth/me')
  const session = await refreshAccessToken()
  return session?.user ? session : null
}

export async function api(path, options = {}, canRefresh = true) {
  const token = getAccessToken()
  const headers = new Headers(options.headers || {})
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include'
  })

  if (response.status === 401 && canRefresh && !path.startsWith('/auth/')) {
    const refreshedSession = await refreshAccessToken()
    if (refreshedSession?.accessToken) return api(path, options, false)
  }

  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(result.message || `Request failed (${response.status}).`)
  }
  return result.data
}

export function apiUrl(path) {
  return `${API_URL}${path}`
}

export function jsonBody(value) {
  return JSON.stringify(value)
}

const base = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export const tokens = {
  getAccess: () => localStorage.getItem('accessToken'),
  getRefresh: () => localStorage.getItem('refreshToken'),
  set: ({ accessToken, refreshToken }) => {
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
  },
  clear: () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  },
  has: () => Boolean(localStorage.getItem('accessToken') || localStorage.getItem('refreshToken')),
}

let refreshPromise = null

async function refresh() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = tokens.getRefresh()
      if (!refreshToken) return false
      const res = await fetch(base + '/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      })
      if (!res.ok) {
        tokens.clear()
        return false
      }
      tokens.set(await res.json())
      return true
    })().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

async function request(path, options = {}, { auth = true, retry = true } = {}) {
  const accessToken = auth ? tokens.getAccess() : null
  const res = await fetch(base + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...options.headers,
    },
  })

  if (res.status === 401 && auth && retry && tokens.getRefresh()) {
    if (await refresh()) {
      return request(path, options, { auth, retry: false })
    }
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || 'Error'), { status: res.status, data })
  return data
}

export const api = {
  register: (body) => request('/register', { method: 'POST', body: JSON.stringify(body) }, { auth: false }),
  confirm: (body) => request('/confirm', { method: 'POST', body: JSON.stringify(body) }, { auth: false }),
  login: (body) => request('/login', { method: 'POST', body: JSON.stringify(body) }, { auth: false }),
  logout: () => {
    const refreshToken = tokens.getRefresh()
    tokens.clear()
    return refreshToken
      ? request('/logout', { method: 'POST', body: JSON.stringify({ refreshToken }) }, { auth: false }).catch(() => {})
      : Promise.resolve()
  },
  me: () => request('/me'),
  updateMe: (body) => request('/me', { method: 'PUT', body: JSON.stringify(body) }),
  changePassword: (body) => request('/me/password', { method: 'PUT', body: JSON.stringify(body) }),
}

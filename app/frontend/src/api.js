const base = '/api'

async function request(path, options = {}) {
  const token = localStorage.getItem('token')
  const res = await fetch(base + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || 'Error'), { status: res.status, data })
  return data
}

export const api = {
  register: (body) => request('/register', { method: 'POST', body: JSON.stringify(body) }),
  confirm: (body) => request('/confirm', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/me'),
  updateMe: (body) => request('/me', { method: 'PUT', body: JSON.stringify(body) }),
  changePassword: (body) => request('/me/password', { method: 'PUT', body: JSON.stringify(body) }),
}

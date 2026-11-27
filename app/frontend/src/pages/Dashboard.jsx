import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, tokens } from '../api'

export default function Dashboard() {
  const nav = useNavigate()
  const [tab, setTab] = useState('profile')
  const [user, setUser] = useState(null)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' })

  useEffect(() => {
    api.me().then(setUser).catch(() => {
      tokens.clear()
      nav('/login')
    })
  }, [nav])

  const logout = async () => {
    await api.logout()
    nav('/login')
  }

  const saveProfile = async (e) => {
    e.preventDefault()
    setError('')
    setMsg('')
    try {
      const updated = await api.updateMe({ name: user.name, email: user.email, phone: user.phone })
      setUser(updated)
      setMsg('Сохранено')
    } catch (err) {
      if (err.status === 401) return nav('/login')
      setError(err.message)
    }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    setError('')
    setMsg('')
    try {
      await api.changePassword(pwd)
      setPwd({ currentPassword: '', newPassword: '' })
      setMsg('Пароль изменён')
    } catch (err) {
      if (err.status === 401) return nav('/login')
      setError(err.message)
    }
  }

  if (!user) return null

  return (
    <div className="dash">
      <div className="dash-head">
        <h1>{user.name}</h1>
        <button type="button" className="secondary" onClick={logout}>Выйти</button>
      </div>
      <div className="tabs">
        <button type="button" className={tab === 'profile' ? 'active' : ''} onClick={() => { setTab('profile'); setMsg(''); setError('') }}>Данные</button>
        <button type="button" className={tab === 'security' ? 'active' : ''} onClick={() => { setTab('security'); setMsg(''); setError('') }}>Безопасность</button>
      </div>
      <div className="panel">
        {tab === 'profile' && (
          <form onSubmit={saveProfile}>
            <label>Имя</label>
            <input value={user.name} onChange={(e) => setUser({ ...user, name: e.target.value })} />
            <label>Email</label>
            <input type="email" value={user.email} onChange={(e) => setUser({ ...user, email: e.target.value })} />
            <label>Телефон</label>
            <input value={user.phone} onChange={(e) => setUser({ ...user, phone: e.target.value })} />
            {error && <p className="error">{error}</p>}
            {msg && <p className="ok">{msg}</p>}
            <button type="submit">Сохранить</button>
          </form>
        )}
        {tab === 'security' && (
          <form onSubmit={savePassword}>
            <label>Текущий пароль</label>
            <input type="password" value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} required />
            <label>Новый пароль</label>
            <input type="password" value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} required />
            {error && <p className="error">{error}</p>}
            {msg && <p className="ok">{msg}</p>}
            <button type="submit">Сменить пароль</button>
          </form>
        )}
      </div>
    </div>
  )
}

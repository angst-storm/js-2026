import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function Login() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const data = await api.login({ email, password })
      localStorage.setItem('token', data.token)
      nav('/dashboard')
    } catch (err) {
      if (err.status === 403) nav('/confirm', { state: { email: err.data?.email || email } })
      else setError(err.message)
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h1>Вход</h1>
      <p className="sub">Войдите в аккаунт</p>
      <label>Email</label>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <label>Пароль</label>
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <p className="error">{error}</p>}
      <button type="submit">Войти</button>
      <p className="nav">Нет аккаунта? <Link to="/register">Регистрация</Link></p>
    </form>
  )
}

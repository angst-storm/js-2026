import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function Register() {
  const nav = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.register(form)
      nav('/confirm', { state: { email: form.email } })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h1>Регистрация</h1>
      <p className="sub">Создайте аккаунт</p>
      <label>Имя</label>
      <input value={form.name} onChange={set('name')} required />
      <label>Email</label>
      <input type="email" value={form.email} onChange={set('email')} required />
      <label>Телефон</label>
      <input value={form.phone} onChange={set('phone')} />
      <label>Пароль</label>
      <input type="password" value={form.password} onChange={set('password')} required />
      {error && <p className="error">{error}</p>}
      <button type="submit">Зарегистрироваться</button>
      <p className="nav">Уже есть аккаунт? <Link to="/login">Войти</Link></p>
    </form>
  )
}

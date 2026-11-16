import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function Confirm() {
  const nav = useNavigate()
  const { state } = useLocation()
  const [email, setEmail] = useState(state?.email || '')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.confirm({ email, code })
      setOk(true)
      setTimeout(() => nav('/login'), 800)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h1>Подтверждение</h1>
      <p className="sub">Код подтверждения: 1234</p>
      <label>Email</label>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <label>Код</label>
      <input value={code} onChange={(e) => setCode(e.target.value)} required />
      {error && <p className="error">{error}</p>}
      {ok && <p className="ok">Подтверждено</p>}
      <button type="submit">Подтвердить</button>
      <p className="nav"><Link to="/login">Ко входу</Link></p>
    </form>
  )
}

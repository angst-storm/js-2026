import { Navigate, Route, Routes } from 'react-router-dom'
import { tokens } from './api'
import Register from './pages/Register'
import Confirm from './pages/Confirm'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'

const Private = ({ children }) => (tokens.has() ? children : <Navigate to="/login" replace />)

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/register" element={<Register />} />
      <Route path="/confirm" element={<Confirm />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
    </Routes>
  )
}

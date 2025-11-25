import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Swal from 'sweetalert2'
import api from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      const token = data?.token
      if (!token) throw new Error('Token faltante')
      login(token)
      Swal.fire({ icon: 'success', title: 'Bienvenido', timer: 1500, showConfirmButton: false })
      navigate('/')
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error de inicio', text: 'Credenciales inválidas' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5 d-flex justify-content-center align-items-center" style={{ minHeight: '70vh' }}>
      <div className="card card-modern" style={{ maxWidth: 480, width: '100%' }}>
        <div className="card-body">
          <h2 className="mb-4 text-center">Ingresar</h2>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-12">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="col-12">
              <label className="form-label">Contraseña</label>
              <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <div className="col-12 d-grid">
              <button className="btn btn-brown" disabled={loading}>{loading ? 'Ingresando...' : 'Ingresar'}</button>
            </div>
          </form>
          <div className="mt-3 text-center">
            <span>¿No tienes cuenta? </span>
            <Link to="/register"><strong>Regístrate aquí</strong></Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
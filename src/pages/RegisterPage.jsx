import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import api from '../services/api.js'

function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [rut, setRut] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirm) {
      Swal.fire({ icon: 'warning', title: 'Contraseñas no coinciden' })
      return
    }
    setLoading(true)
    try {
      await api.post('/auth/register', { name, email, rut, phone, password })
      Swal.fire({ icon: 'success', title: 'Registro exitoso', timer: 1500, showConfirmButton: false })
      navigate('/login')
    } catch {
      Swal.fire({ icon: 'error', title: 'Error de registro' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-4">
      <h1 className="mb-4 text-brown" style={{ fontWeight: 700 }}>Registro</h1>
      <form onSubmit={handleSubmit} className="row g-3" style={{ maxWidth: 520 }}>
        <div className="col-12">
          <label className="form-label">Nombre</label>
          <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} required />
        </div>
        <div className="col-12">
          <label className="form-label">Email</label>
          <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div className="col-md-6">
          <label className="form-label">Rut</label>
          <input type="text" className="form-control" value={rut} onChange={e => setRut(e.target.value)} required />
        </div>
        <div className="col-md-6">
          <label className="form-label">Teléfono</label>
          <input type="tel" className="form-control" value={phone} onChange={e => setPhone(e.target.value)} required />
        </div>
        <div className="col-md-6">
          <label className="form-label">Contraseña</label>
          <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} required />
        </div>
        <div className="col-md-6">
          <label className="form-label">Confirmar</label>
          <input type="password" className="form-control" value={confirm} onChange={e => setConfirm(e.target.value)} required />
        </div>
        <div className="col-12">
          <button className="btn btn-brown" disabled={loading}>{loading ? 'Registrando...' : 'Registrarse'}</button>
        </div>
      </form>
    </div>
  )
}

export default RegisterPage
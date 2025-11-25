import { useEffect, useMemo, useState } from 'react'
import api from '../services/api.js'
import Swal from 'sweetalert2'

const validateRut = (rut) => {
  if (!rut) return false
  const s = String(rut).replace(/\./g, '').replace(/\s/g, '').toUpperCase()
  const normalized = s.includes('-') ? s : (s.length > 1 ? `${s.slice(0, -1)}-${s.slice(-1)}` : s)
  return /^\d{7,8}-[\dK]$/.test(normalized)
}

function UserFormModal({ show, onClose, initialValues = {}, mode = 'create', onSaved }) {
  const [name, setName] = useState(initialValues.name || '')
  const [email, setEmail] = useState(initialValues.email || '')
  const [password, setPassword] = useState('')
  const [rut, setRut] = useState(initialValues.rut || '')
  const [phone, setPhone] = useState(initialValues.phone || '')
  const [role, setRole] = useState((initialValues.role && String(initialValues.role).toUpperCase().replace('ROLE_', '')) || 'USER')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setName(initialValues.name || '')
    setEmail(initialValues.email || '')
    setRut(initialValues.rut || '')
    setPhone(initialValues.phone || '')
    setRole((initialValues.role && String(initialValues.role).toUpperCase().replace('ROLE_', '')) || 'USER')
    setPassword('')
  }, [initialValues])

  const canSubmit = useMemo(() => {
    const baseOk = name.trim() && email.trim() && role
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    const rutOk = validateRut(rut)
    const passOk = mode === 'create' ? password.trim().length >= 6 : (password.length === 0 || password.length >= 6)
    return !!baseOk && emailOk && rutOk && passOk && !loading
  }, [name, email, role, rut, password, loading, mode])

  const submit = async (e) => {
    e.preventDefault()
    const newErrors = {}
    if (!name.trim()) newErrors.name = 'El nombre es obligatorio.'
    if (!email.trim()) newErrors.email = 'El email es obligatorio.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = 'Formato de email inválido.'
    if (!validateRut(rut)) newErrors.rut = 'Formato de RUT inválido (ej: 21898113-k).'
    if (!phone.trim()) newErrors.phone = 'El teléfono es obligatorio.'
    if (mode === 'create') {
      if (!password) newErrors.password = 'La contraseña es obligatoria para nuevos usuarios.'
      else if (password.length < 6) newErrors.password = 'La contraseña debe tener al menos 6 caracteres.'
    } else if (password && password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres.'
    }
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return
    setLoading(true)
    Swal.fire({
      title: mode === 'create' ? 'Creando usuario…' : 'Actualizando usuario…',
      html: '<div class="spinner-border text-warning" role="status"></div>',
      allowOutsideClick: false,
      showConfirmButton: false,
      didOpen: () => Swal.showLoading()
    })
    try {
      if (mode === 'create') {
        const res = await api.post('/users', { name, email, password, rut, phone, role })
        const newId = res?.data?.id || res?.data?._id
        Swal.fire({ icon: 'success', title: '¡Usuario creado!', text: `ID: ${newId}`, timer: 1600, showConfirmButton: false })
      } else {
        const id = initialValues.id || initialValues._id
        await api.put(`/users/${id}`, { name, email, ...(password ? { password } : {}), rut, phone, role })
        Swal.fire({ icon: 'success', title: '¡Usuario actualizado!', timer: 1200, showConfirmButton: false })
      }
      onSaved && onSaved()
      onClose()
    } catch (error) {
      let msg = 'Ocurrió un error desconocido.'
      const status = error?.response?.status
      const data = error?.response?.data
      if (status === 401 || status === 403) msg = 'Requiere permisos de administrador.'
      if (status === 400) msg = data?.message || 'Verifique los datos (ej: RUT/Email duplicado).'
      else if (status === 409) msg = 'El email o RUT ya están registrados.'
      else if (data?.message) msg = data.message
      Swal.fire({ icon: 'error', title: mode === 'create' ? 'Error al Crear Usuario' : 'Error al Actualizar Usuario', text: msg })
    } finally {
      setLoading(false)
    }
  }

  if (!show) return null

  return (
    <div className="position-fixed top-0 start-0 w-100 h-100" style={{ background: 'rgba(0,0,0,0.35)', zIndex: 1050 }}>
      <div className="container h-100 d-flex align-items-center justify-content-center">
        <div className="card card-modern" style={{ width: '100%', maxWidth: 720 }}>
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="mb-0 text-brown" style={{ fontWeight: 700 }}>{mode === 'create' ? 'Crear Nuevo Usuario' : 'Editar Usuario'}</h4>
              <button className="btn btn-outline-secondary btn-sm" onClick={onClose}>Cerrar</button>
            </div>
            <form onSubmit={submit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Nombre</label>
                <input className="form-control" value={name} onChange={e => { setName(e.target.value); setErrors({ ...errors, name: '' }) }} required />
                {errors.name && <div className="text-danger small mt-1">{errors.name}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" value={email} onChange={e => { setEmail(e.target.value); setErrors({ ...errors, email: '' }) }} required disabled={mode !== 'create'} />
                {errors.email && <div className="text-danger small mt-1">{errors.email}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Contraseña</label>
                <input type="password" className="form-control" value={password} onChange={e => { setPassword(e.target.value); setErrors({ ...errors, password: '' }) }} placeholder={mode !== 'create' ? 'Dejar en blanco para mantener' : ''} />
                {errors.password && <div className="text-danger small mt-1">{errors.password}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">RUT</label>
                <input className="form-control" value={rut} onChange={e => { setRut(e.target.value); setErrors({ ...errors, rut: '' }) }} />
                {errors.rut && <div className="text-danger small mt-1">{errors.rut}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Teléfono</label>
                <input className="form-control" value={phone} onChange={e => { setPhone(e.target.value); setErrors({ ...errors, phone: '' }) }} />
                {errors.phone && <div className="text-danger small mt-1">{errors.phone}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Rol</label>
                <select className="form-select" value={role} onChange={e => setRole(e.target.value)}>
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
              <div className="col-12 d-flex align-items-center gap-2">
                <button className="btn btn-brown" disabled={!canSubmit || loading}>{loading ? 'Guardando...' : (mode === 'create' ? 'Crear' : 'Guardar')}</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserFormModal
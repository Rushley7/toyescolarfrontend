import { useEffect, useState } from 'react'
import api from '../services/api.js'
import Swal from 'sweetalert2'
import UserFormModal from '../components/UserFormModal.jsx'

function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/users')
      .then(res => setUsers(res.data || []))
      .catch((err) => {
        const status = err?.response?.status
        if (status === 401 || status === 403) {
          Swal.fire({ icon: 'warning', title: 'Acceso restringido', text: 'Inicia sesión como Admin para ver usuarios.' })
        } else {
          Swal.fire({ icon: 'error', title: 'No se pudo cargar usuarios' })
        }
        setUsers([])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const toggleBlock = async (u) => {
    try {
      await api.put(`/users/${u.id || u._id}/toggle-lock`)
      Swal.fire({ icon: 'success', title: 'Actualizado', timer: 1000, showConfirmButton: false })
      load()
    } catch (err) {
      const status = err?.response?.status
      if (status === 401 || status === 403) {
        Swal.fire({ icon: 'warning', title: 'Acceso restringido', text: 'Requiere permisos de administrador.' })
      } else {
        Swal.fire({ icon: 'error', title: 'No se pudo actualizar' })
      }
    }
  }

  const toggleRole = async (u) => {
    const nextRole = String(u.role).toUpperCase() === 'ADMIN' || String(u.role).toUpperCase() === 'ROLE_ADMIN' ? 'USER' : 'ADMIN'
    try {
      await api.put(`/users/${u.id || u._id}/role`, { role: nextRole })
      Swal.fire({ icon: 'success', title: 'Rol actualizado', timer: 1000, showConfirmButton: false })
      load()
    } catch (err) {
      const status = err?.response?.status
      if (status === 401 || status === 403) {
        Swal.fire({ icon: 'warning', title: 'Acceso restringido', text: 'Requiere permisos de administrador.' })
      } else {
        Swal.fire({ icon: 'error', title: 'No se pudo actualizar el rol' })
      }
    }
  }

  const openCreate = () => { setEditing(null); setShowModal(true) }
  const openEdit = (u) => { setEditing(u); setShowModal(true) }
  const closeModal = () => { setShowModal(false); setEditing(null) }

  if (loading) return <div className="container py-4">Cargando...</div>

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="mb-0 text-brown" style={{ fontWeight: 700 }}>Usuarios</h1>
        <button className="btn btn-brown btn-lg" onClick={openCreate}>Crear Nuevo Usuario</button>
      </div>
      <UserFormModal show={showModal} onClose={closeModal} initialValues={editing || {}} mode={editing ? 'edit' : 'create'} onSaved={load} />
      <div className="table-responsive">
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Email</th>
              <th>RUT</th>
              <th>Rol</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id || u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.rut || '-'}</td>
                <td>{u.role}</td>
                <td>
                  <span className={`badge ${ (u.locked || u.blocked) ? 'bg-danger' : 'bg-success' } d-inline-flex align-items-center gap-1`}>
                    { (u.locked || u.blocked) ? '🔒 Bloqueado' : '🔓 Activo' }
                  </span>
                </td>
                <td>
                  <button className="btn btn-sm btn-warning" onClick={() => toggleBlock(u)}>
                    {(u.locked || u.blocked) ? 'Desbloquear' : 'Bloquear'}
                  </button>
                  <button className="btn btn-sm btn-outline-primary ms-2" onClick={() => toggleRole(u)}>
                    Cambiar Rol
                  </button>
                  <button className="btn btn-sm btn-brown ms-2" onClick={() => openEdit(u)}>
                    Editar
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan="5">Sin usuarios</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminUsersPage
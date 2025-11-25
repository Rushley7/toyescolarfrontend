import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Swal from 'sweetalert2'
import api from '../services/api.js'

function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const loadOrders = () => {
    setLoading(true)
    api.get('/orders')
      .then(res => {
        const arr = Array.isArray(res.data) ? res.data : []
        const sorted = [...arr].sort((a, b) => {
          const ad = a.createdAt ? new Date(a.createdAt).getTime() : 0
          const bd = b.createdAt ? new Date(b.createdAt).getTime() : 0
          if (ad !== bd) return bd - ad
          const ai = Number(a.id ?? a._id ?? 0)
          const bi = Number(b.id ?? b._id ?? 0)
          if (!Number.isNaN(ai) && !Number.isNaN(bi)) return bi - ai
          return String(b.id ?? b._id ?? '').localeCompare(String(a.id ?? a._id ?? ''))
        })
        setOrders(sorted)
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadOrders() }, [])

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus })
      Swal.fire({ icon: 'success', title: 'Estado actualizado', timer: 1000, showConfirmButton: false })
      loadOrders()
    } catch (error) {
      const msg = error?.response?.data?.message || 'No se pudo actualizar'
      Swal.fire({ icon: 'error', title: 'Error', text: msg })
    }
  }

  const badgeClass = (s) => {
    const status = String(s || 'PENDING').toUpperCase()
    if (status === 'ACCEPTED') return 'bg-success'
    if (status === 'REJECTED') return 'bg-danger'
    return 'bg-warning'
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="mb-0 text-brown" style={{ fontWeight: 700 }}>Órdenes</h1>
        <button className="btn btn-outline-secondary btn-sm" onClick={loadOrders}>Refrescar</button>
      </div>
      {loading ? (
        <div>Cargando...</div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>ID Pedido</th>
                <th>Cliente</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id || o._id}>
                  <td>{o.id || o._id}</td>
                  <td>{o.user?.email || o.email || '-'}</td>
                  <td>
                    <span className={`badge ${badgeClass(o.status)}`}>{o.status || 'PENDING'}</span>
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <Link className="btn btn-sm btn-outline-secondary" to={`/my-orders/${o.id || o._id}`}>Ver detalle</Link>
                      {String(o.status || 'PENDING').toUpperCase() === 'PENDING' && (
                        <>
                          <button className="btn btn-sm btn-success" onClick={() => handleStatusChange(o.id || o._id, 'ACCEPTED')}>✅ Aceptar</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleStatusChange(o.id || o._id, 'REJECTED')}>❌ Rechazar</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="6">No hay órdenes</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminOrdersPage
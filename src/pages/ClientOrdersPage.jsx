import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

function ClientOrdersPage() {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const badgeClass = (s) => {
    const status = String(s || 'pendiente').toLowerCase()
    if (status === 'pagado') return 'bg-success'
    if (status === 'rechazado') return 'bg-danger'
    return 'bg-warning'
  }

  const labelStatus = (s) => (String(s || 'pendiente').toUpperCase())

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setLoading(true)
    api.get('/orders/my-orders/summary')
      .then(res => {
        const arr = res.data || []
        setOrders(Array.isArray(arr) ? arr : [])
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [isAuthenticated, user])

  return (
    <div className="container py-4">
      <h1 className="mb-3 text-brown" style={{ fontWeight: 700 }}>Mis Órdenes</h1>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>ID Pedido</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id || o._id}>
                  <td>{o.id || o._id}</td>
                  <td>
                    <span className={`badge ${badgeClass(o.status)}`}>{labelStatus(o.status)}</span>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="2">No tienes pedidos</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ClientOrdersPage

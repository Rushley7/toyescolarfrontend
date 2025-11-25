import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

const formatter = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })

function OrderDetailPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setLoading(true)
    api.get(`/orders/${orderId}`)
      .then(res => setOrder(res.data || null))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false))
  }, [orderId, isAuthenticated])

  const items = Array.isArray(order?.items) ? order.items : []
  const itemsSorted = [...items].sort((a, b) => {
    const ai = (a?.product?.name || a?.name || '').toString()
    const bi = (b?.product?.name || b?.name || '').toString()
    return ai.localeCompare(bi)
  })
  const total = useMemo(() => {
    if (typeof order?.total === 'number') return order.total
    return items.reduce((acc, it) => acc + ((it.price || 0) * (it.quantity || 0)), 0)
  }, [order, items])

  const status = String(order?.status || 'PENDING').toUpperCase()
  const badgeClass = status === 'ACCEPTED' ? 'bg-success' : status === 'REJECTED' ? 'bg-danger' : 'bg-warning'

  const getImage = (it) => {
    const url = it?.product?.imageUrl || it?.imageUrl || ''
    const name = it?.product?.name || it?.name || ''
    if (url) {
      const s = String(url).trim()
      if (s.startsWith('http') || s.startsWith('/')) return s
      return `/Images/${s}`
    }
    if (name) return `/Images/${String(name).trim()}.png`
    return 'https://placehold.co/80x80?text=Sin+Foto'
  }

  if (loading) return <div className="container py-4">Cargando...</div>

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="mb-0 text-brown" style={{ fontWeight: 700 }}>Detalle de Orden #{orderId}</h1>
        <span className={`badge ${badgeClass}`}>{status}</span>
      </div>
      <div className="card card-modern mb-3">
        <div className="card-body d-flex justify-content-between">
          <div>
            <div><strong>Fecha:</strong> {order?.createdAt ? new Date(order.createdAt).toLocaleString() : '-'}</div>
            <div><strong>Cliente:</strong> {order?.user?.email || order?.email || '-'}</div>
          </div>
          <div className="text-end">
            <div><strong>Total:</strong> {formatter.format(total)}</div>
          </div>
        </div>
      </div>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Cantidad</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {itemsSorted.map((it, idx) => (
              <tr key={idx}>
                <td>
                  <img
                    src={getImage(it)}
                    alt={it?.product?.name || it?.name || 'Producto'}
                    style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8 }}
                  />
                </td>
                <td className="fw-semibold text-brown">{it?.product?.name || it?.name || 'Producto'}</td>
                <td><span className="badge bg-light text-dark">x{it.quantity || 0}</span></td>
                <td className="fw-bold">{formatter.format((it.price || 0) * (it.quantity || 0))}</td>
              </tr>
            ))}
            {itemsSorted.length === 0 && (
              <tr>
                <td colSpan="4">Sin productos</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default OrderDetailPage
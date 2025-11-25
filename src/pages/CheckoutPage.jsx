import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../services/api.js'

const formatter = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })

function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [method, setMethod] = useState('CARD')

  const handlePurchase = async () => {
    if (!isAuthenticated) {
      Swal.fire({ icon: 'info', title: 'Inicia sesión para pagar' })
      navigate('/login')
      return
    }
    if (items.length === 0) {
      Swal.fire({ icon: 'info', title: 'Tu carrito está vacío' })
      navigate('/')
      return
    }
    try {
      Swal.fire({
        title: 'Procesando Compra…',
        html: '<div class="spinner-border text-warning" role="status"></div>',
        allowOutsideClick: false,
        showConfirmButton: false
      })
      const itemsPayload = items.map(i => ({ productId: i.id, quantity: i.quantity }))
      const orderData = { items: itemsPayload }
      const res = await api.post('/orders', orderData)
      if (res?.status === 201 || res?.status === 200) {
        await Swal.fire({ icon: 'success', title: 'Pago aprobado', text: 'Tu orden fue creada', timer: 1500, showConfirmButton: false })
        clearCart()
        navigate('/my-orders')
      } else {
        Swal.fire({ icon: 'error', title: 'No se pudo procesar el pago' })
      }
    } catch (error) {
      const msg = error?.response?.data?.message || 'No se pudo procesar el pago'
      Swal.fire({ icon: 'error', title: 'Error', text: msg })
    }
  }

  return (
    <div className="container py-4">
      <h1 className="mb-3 text-brown" style={{ fontWeight: 700 }}>Procesando Compra</h1>
      <div className="row g-3">
        <div className="col-12 col-md-7">
          <div className="card card-modern">
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">Dirección</label>
                <div className="form-control">Av. Siempre Viva 742, Springfield</div>
              </div>
              <div className="mb-3">
                <label className="form-label">Método de Pago</label>
                <select className="form-select" value={method} onChange={e => setMethod(e.target.value)}>
                  <option value="CARD">Tarjeta</option>
                  <option value="TRANSFER">Transferencia</option>
                  <option value="CASH">Efectivo</option>
                </select>
              </div>
              <button className="btn btn-brown" onClick={handlePurchase}>Pagar Compra</button>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-5">
          <div className="card card-modern">
            <div className="card-body">
              <h5 className="card-title mb-3">Resumen</h5>
              <ul className="list-group mb-3">
                {items.map(i => (
                  <li className="list-group-item d-flex justify-content-between align-items-center" key={i.id}>
                    <span>{i.name} x{i.quantity}</span>
                    <span>{formatter.format((i.price || 0) * i.quantity)}</span>
                  </li>
                ))}
                {items.length === 0 && (
                  <li className="list-group-item">No hay productos</li>
                )}
              </ul>
              <div className="d-flex justify-content-between">
                <span className="fw-bold">Total</span>
                <span className="fw-bold">{formatter.format(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
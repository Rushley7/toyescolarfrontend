import { useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../services/api.js'

const formatter = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })

function CartPage() {
  const { items, total, removeFromCart, clearCart } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const checkout = () => {
    if (!isAuthenticated) {
      Swal.fire({ icon: 'info', title: 'Inicia sesión para pagar' })
      navigate('/login')
      return
    }
    navigate('/checkout')
  }

  return (
    <div className="container py-4">
      <h1 className="mb-4">Tu Carrito</h1>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Precio</th>
              <th>Cantidad</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map(i => (
              <tr key={i.id}>
                <td className="d-flex align-items-center gap-2">
                  <img
                    src={i.imageUrl || `/Images/${String(i.name).trim()}.png`}
                    alt={i.name}
                    style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }}
                    onError={(e) => {
                      const t = e.currentTarget
                      const tried = Number(t.dataset.try || 0)
                      const base = (String(i.imageUrl || '').trim().replace(/\.[^/.]+$/, '') || String(i.name).trim())
                      const exts = ['png', 'jpg', 'jpeg', 'webp']
                      if (tried < exts.length) {
                        t.dataset.try = tried + 1
                        t.src = `/Images/${base}.${exts[tried]}`
                      }
                    }}
                  />
                  <span>{i.name}</span>
                </td>
                <td>{formatter.format(i.price || 0)}</td>
                <td>{i.quantity}</td>
                <td>{formatter.format((i.price || 0) * i.quantity)}</td>
                <td>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => removeFromCart(i.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan="5">Tu carrito está vacío</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="d-flex justify-content-between align-items-center mt-3">
        <div className="fs-5">Total Final: <strong>{formatter.format(total)}</strong></div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary" onClick={clearCart} disabled={items.length === 0}>Vaciar</button>
          <button className="btn btn-brown" onClick={checkout} disabled={items.length === 0}>Ir a Pagar</button>
        </div>
      </div>
    </div>
  )
}

export default CartPage
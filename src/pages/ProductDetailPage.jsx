import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api.js'
import { useCart } from '../context/CartContext.jsx'
import Swal from 'sweetalert2'

const formatter = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })
const placeholder = 'https://placehold.co/600x400?text=Sin+Foto'

function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)

  useEffect(() => {
    api.get(`/products/${id}`, { headers: { 'X-Skip-Auth': '1' } })
      .then(res => setProduct(res.data || null))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
  }, [id])

  const stock = typeof product?.stock === 'number' ? product.stock : 99
  const getBaseName = () => {
    const url = product?.imageUrl
    if (url) {
      const s = String(url).trim()
      const parts = s.split('.')
      if (parts.length > 1) parts.pop()
      return parts.join('.') || (product?.name ? String(product.name).trim() : '')
    }
    return product?.name ? String(product.name).trim() : ''
  }

  const imageSrc = (() => {
    const url = product?.imageUrl
    if (url) {
      const s = String(url).trim()
      if (!s) return placeholder
      if (s.startsWith('http') || s.startsWith('/')) return s
      return `/Images/${s}`
    }
    const base = getBaseName()
    if (base) return `/Images/${base}.png`
    return placeholder
  })()

  const onQtyChange = (e) => {
    const val = Number(e.target.value)
    if (Number.isNaN(val)) return
    setQty(Math.min(Math.max(1, val), stock))
  }

  if (loading) return <div className="container py-4">Cargando...</div>
  if (!product) return <div className="container py-4">Producto no encontrado</div>

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-md-6">
          <div className="card card-modern">
            <img
              src={imageSrc}
              alt={product.name}
              className="card-img-top"
              style={{ objectFit: 'cover', maxHeight: 420 }}
              onError={(e) => {
                const t = e.currentTarget
                const tried = Number(t.dataset.try || 0)
                const base = getBaseName()
                const exts = ['png', 'jpg', 'jpeg', 'webp']
                if (tried < exts.length) {
                  t.dataset.try = tried + 1
                  t.src = `/Images/${base}.${exts[tried]}`
                } else {
                  t.src = placeholder
                }
              }}
            />
          </div>
        </div>
        <div className="col-12 col-md-6">
          <div className="card card-modern">
            <div className="card-body">
              <h2 className="text-brown" style={{ fontWeight: 700 }}>{product.name}</h2>
              <div className="mb-2">Categoría: {product.category || 'General'}</div>
              <p className="text-muted">{product.description || 'Sin descripción'}</p>
              <div className="fs-4 text-brown mb-2">{formatter.format(product.price || 0)}</div>
              <div className="mb-3">Stock disponible: {stock}</div>
              <div className="mb-3" style={{ maxWidth: 200 }}>
                <label className="form-label">Cantidad</label>
                <div className="input-group">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                  >−</button>
                  <input type="number" min={1} max={stock} value={qty} onChange={onQtyChange} className="form-control" />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setQty(Math.min(stock, qty + 1))}
                  >+</button>
                </div>
              </div>
              <div className="d-flex gap-2">
                <button className="btn btn-brown" onClick={() => { addToCart(product, qty); Swal.fire({ icon: 'success', title: 'Agregado al carrito', timer: 1200, showConfirmButton: false }) }}>Agregar al Carrito</button>
                <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>Volver atrás</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailPage
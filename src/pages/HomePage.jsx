import { useEffect, useState } from 'react'
import api from '../services/api.js'
import Swal from 'sweetalert2'
import { useCart } from '../context/CartContext.jsx'
import { Link } from 'react-router-dom'

const formatter = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })
const placeholder = 'https://placehold.co/600x400?text=Sin+Foto'

function HomePage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()
  const [quantities, setQuantities] = useState({})
  const [selected, setSelected] = useState({ escolar: true, arte: true, juguetes: true })
  const slides = [
    {
      title: 'Descuentos en tu primera compra',
      subtitle: 'Aprovecha precios especiales en tu primera orden',
      tone: 'accent'
    },
    {
      title: 'No olvides contactarnos',
      subtitle: '+56 9 1234 5678 · Te responderemos dentro de 24–48 horas hábiles.',
      tone: 'brown'
    },
    {
      title: 'Vuelta a Clases con Estilo',
      subtitle: 'Útiles, arte y juguetes para un año increíble',
      tone: 'accent'
    }
  ]
  const [slide, setSlide] = useState(0)
  const prevSlide = () => setSlide((s) => (s - 1 + slides.length) % slides.length)
  const nextSlide = () => setSlide((s) => (s + 1) % slides.length)

  useEffect(() => {
    api.get('/products', { headers: { 'X-Skip-Auth': '1' } })
      .then(res => {
        const data = res?.data
        const arr = Array.isArray(data)
          ? data
          : Array.isArray(data?.content)
            ? data.content
            : Array.isArray(data?.items)
              ? data.items
              : Array.isArray(data?._embedded?.products)
                ? data._embedded.products
                : []
        const list = arr.filter(p => {
          const name = String(p?.name ?? '').trim().toLowerCase()
          const idv = p?.id ?? p?._id
          return !(name === 'string' && (idv === 0 || idv === '0'))
        })
        setProducts(list)
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  const getBaseName = (p) => {
    const url = p?.imageUrl
    if (url) {
      const s = String(url).trim()
      const parts = s.split('.')
      if (parts.length > 1) parts.pop()
      return parts.join('.') || (p?.name ? String(p.name).trim() : '')
    }
    return p?.name ? String(p.name).trim() : ''
  }

  const getImageSrc = (p) => {
    const url = p?.imageUrl
    if (url) {
      const s = String(url).trim()
      if (!s) return placeholder
      if (s.startsWith('http') || s.startsWith('/')) return s
      return `/Images/${s}`
    }
    const base = getBaseName(p)
    if (base) return `/Images/${base}.png`
    return placeholder
  }

  if (loading) return <div className="container py-4">Cargando...</div>

  return (
    <div className="container py-4">
      <div className="mb-4">
        <div className="position-relative card-modern" style={{ overflow: 'hidden' }}>
          <div className="d-flex" style={{ transition: 'transform .4s ease', transform: `translateX(-${slide * 100}%)` }}>
            {slides.map((s, idx) => (
              <div key={idx} className="p-4 flex-shrink-0" style={{ width: '100%' }}>
                <div
                  className="rounded-4 p-4 d-flex flex-column flex-md-row align-items-center justify-content-between"
                  style={{
                    background: s.tone === 'brown' ? 'linear-gradient(135deg, #5d4037, #4a322b)' : 'linear-gradient(135deg, #ffa726, #ffcc80)',
                    color: '#fff'
                  }}
                >
                  <div className="me-md-3">
                    <div className="fs-2 fw-bold">{s.title}</div>
                    <div className="mt-2" style={{ fontSize: '1.06rem' }}>{s.subtitle}</div>
                  </div>
                  <div className="d-none d-md-block">
                    <span className="fs-1">🧸📚</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn-outline-light position-absolute top-50 start-0 translate-middle-y ms-2" onClick={prevSlide} aria-label="Anterior">‹</button>
          <button type="button" className="btn btn-outline-light position-absolute top-50 end-0 translate-middle-y me-2" onClick={nextSlide} aria-label="Siguiente">›</button>
          <div className="position-absolute bottom-0 start-0 end-0 d-flex justify-content-center gap-2 pb-3">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`btn ${i === slide ? 'bg-light' : 'btn-light'} p-0`}
                style={{ width: 10, height: 10, borderRadius: '50%' }}
                onClick={() => setSlide(i)}
                aria-label={`Ir al slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="row g-2">
        <div className="col-12 col-md-2">
          <div className="position-sticky" style={{ top: 72 }}>
            <div className="mb-1 text-brown fw-bold">Filtros</div>
            <div className="d-flex flex-column gap-1">
              <button
                type="button"
                className={`btn btn-sm rounded-pill ${selected.escolar ? 'btn-brown' : 'btn-outline-secondary'}`}
                style={{ fontSize: '0.85rem', padding: '6px 10px' }}
                onClick={() => setSelected(prev => ({ ...prev, escolar: !prev.escolar }))}
              >Escolar</button>
              <button
                type="button"
                className={`btn btn-sm rounded-pill ${selected.arte ? 'btn-brown' : 'btn-outline-secondary'}`}
                style={{ fontSize: '0.85rem', padding: '6px 10px' }}
                onClick={() => setSelected(prev => ({ ...prev, arte: !prev.arte }))}
              >Artes</button>
              <button
                type="button"
                className={`btn btn-sm rounded-pill ${selected.juguetes ? 'btn-brown' : 'btn-outline-secondary'}`}
                style={{ fontSize: '0.85rem', padding: '6px 10px' }}
                onClick={() => setSelected(prev => ({ ...prev, juguetes: !prev.juguetes }))}
              >Juguetes</button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary rounded-pill"
                style={{ fontSize: '0.85rem', padding: '6px 10px' }}
                onClick={() => setSelected({ escolar: true, arte: true, juguetes: true })}
              >Restablecer</button>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-10">
          <div className="row g-3">
            {products.filter(p => {
              const c = String(p?.category || '').trim().toLowerCase()
              const cat = c === 'artes' ? 'arte' : c
              if (cat === 'escolar') return selected.escolar
              if (cat === 'arte') return selected.arte
              if (cat === 'juguetes') return selected.juguetes
              return selected.escolar || selected.arte || selected.juguetes
            }).map(p => (
          <div key={p.id || p._id} className="col-12 col-sm-6 col-md-4 col-lg-3">
            <div className="card h-100 card-modern">
              <Link to={`/product/${p.id || p._id}`}>
                <img
                  src={getImageSrc(p)}
                  className="card-img-top"
                  alt={p.name}
                  style={{ objectFit: 'cover', height: 220 }}
                  onError={(e) => {
                    const t = e.currentTarget
                    const tried = Number(t.dataset.try || 0)
                    const id = p.id || p._id
                    const base = getBaseName(p)
                    const exts = ['png', 'jpg', 'jpeg', 'webp']
                    if (tried < exts.length) {
                      t.dataset.try = tried + 1
                      t.src = `/Images/${base}.${exts[tried]}`
                    } else {
                      t.src = placeholder
                    }
                  }}
                />
              </Link>
              <div className="card-body d-flex flex-column">
                <h5 className="card-title">
                  <Link to={`/product/${p.id || p._id}`} className="text-decoration-none text-brown">{p.name}</Link>
                </h5>
                <div className="fs-5 fw-bold text-brown mb-2">{formatter.format(Number(p.price) || 0)}</div>
                <div className="text-muted mb-2" style={{ minHeight: 48 }}>{p.description || ''}</div>
                <div className="mb-2"><small className="text-secondary">Stock: {Number.isFinite(Number(p.stock)) ? Number(p.stock) : 0}</small></div>
                <div className="mb-2" style={{ maxWidth: 140 }}>
                  <label className="form-label">Cantidad</label>
                  <div className="input-group">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        const id = p.id || p._id
                        const current = quantities[id] ?? 1
                        const next = Math.max(1, current - 1)
                        setQuantities(prev => ({ ...prev, [id]: next }))
                      }}
                    >−</button>
                    <input
                      type="number"
                      min={1}
                      max={Number.isFinite(Number(p.stock)) ? Number(p.stock) : 99}
                      value={quantities[p.id || p._id] ?? 1}
                      onChange={(e) => {
                        const id = p.id || p._id
                        const stock = Number.isFinite(Number(p.stock)) ? Number(p.stock) : 99
                        const val = Math.max(1, Math.min(stock, Number(e.target.value)))
                        setQuantities(prev => ({ ...prev, [id]: val }))
                      }}
                      className="form-control"
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        const id = p.id || p._id
                        const stock = Number.isFinite(Number(p.stock)) ? Number(p.stock) : 99
                        const current = quantities[id] ?? 1
                        const next = Math.min(stock, current + 1)
                        setQuantities(prev => ({ ...prev, [id]: next }))
                      }}
                    >+</button>
                  </div>
                </div>
                <button
                  className="btn btn-lg btn-brown mt-auto"
                  onClick={() => {
                    const id = p.id || p._id
                    const qty = quantities[id] ?? 1
                    addToCart(p, qty)
                    Swal.fire({ icon: 'success', title: 'Agregado al carrito', timer: 1000, showConfirmButton: false })
                  }}
                >
                  Agregar 🛒
                </button>
              </div>
            </div>
          </div>
        ))}
        {products.length === 0 && (
          <div className="col-12">No hay productos disponibles</div>
        )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage
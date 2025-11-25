import { useEffect, useState } from 'react'
import Swal from 'sweetalert2'
import api from '../services/api.js'
import ProductFormModal from '../components/ProductFormModal.jsx'

const formatter = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })
const placeholder = 'https://placehold.co/80x80?text=Sin+Foto'

function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    api.get('/products')
      .then(res => setProducts(res.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const normalizeImage = (file, size = 600, mime = 'image/png', quality = 0.92) => {
    return new Promise((resolve) => {
      const makePlaceholder = (text) => {
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#f5f5f5'
        ctx.fillRect(0, 0, size, size)
        ctx.fillStyle = '#cfcfcf'
        const pad = 24
        for (let i = 0; i < size; i += 12) {
          ctx.fillRect(i, 0, 6, 6)
          ctx.fillRect(0, i, 6, 6)
        }
        ctx.fillStyle = '#444'
        const label = (text || 'archivo').slice(0, 40)
        const fontSize = 20
        ctx.font = `${fontSize}px sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(label, size / 2, size / 2)
        canvas.toBlob((blob) => {
          resolve(blob)
        }, mime, quality)
      }
      if (file && String(file.type || '').toLowerCase().startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = () => {
          const img = new Image()
          img.onload = () => {
            const canvas = document.createElement('canvas')
            canvas.width = size
            canvas.height = size
            const ctx = canvas.getContext('2d')
            const ratio = Math.max(size / img.width, size / img.height)
            const newW = img.width * ratio
            const newH = img.height * ratio
            const dx = (size - newW) / 2
            const dy = (size - newH) / 2
            ctx.drawImage(img, dx, dy, newW, newH)
            canvas.toBlob((blob) => {
              resolve(blob)
            }, mime, quality)
          }
          img.onerror = () => makePlaceholder(file.name)
          img.src = reader.result
        }
        reader.onerror = () => makePlaceholder(file.name)
        reader.readAsDataURL(file)
      } else {
        makePlaceholder(file?.name)
      }
    })
  }

  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const openCreate = () => { setEditing(null); setShowModal(true) }
  const openEdit = (p) => { setEditing(p); setShowModal(true) }
  const closeModal = () => { setShowModal(false); setEditing(null) }
  const saveProduct = async (payload) => {
    try {
      if (editing) {
        await api.put(`/products/${editing.id || editing._id}`, payload)
        Swal.fire({ icon: 'success', title: 'Producto actualizado', timer: 1000, showConfirmButton: false })
      } else {
        await api.post('/products', payload)
        Swal.fire({ icon: 'success', title: 'Producto creado', timer: 1200, showConfirmButton: false })
      }
      load()
    } catch {
      Swal.fire({ icon: 'error', title: editing ? 'No se pudo actualizar' : 'No se pudo crear' })
    }
  }

  const removeProduct = async (id) => {
    const { isConfirmed } = await Swal.fire({ title: '¿Borrar producto?', icon: 'warning', showCancelButton: true })
    if (!isConfirmed) return
    try {
      await api.delete(`/products/${id}`)
      Swal.fire({ icon: 'success', title: 'Producto eliminado', timer: 1000, showConfirmButton: false })
      load()
    } catch {
      Swal.fire({ icon: 'error', title: 'No se pudo eliminar' })
    }
  }

  const submitEdit = async (payload) => {
    try {
      await api.put(`/products/${editing.id || editing._id}`, payload)
      Swal.fire({ icon: 'success', title: 'Producto actualizado', timer: 1000, showConfirmButton: false })
      setEditing(null)
      load()
    } catch {
      Swal.fire({ icon: 'error', title: 'No se pudo actualizar' })
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="mb-0 text-brown" style={{ fontWeight: 700 }}>Inventario</h1>
      </div>
      <div className="d-flex justify-content-end mb-3">
        <button className="btn btn-brown btn-lg" onClick={openCreate}>Crear Nuevo Producto</button>
      </div>
      <ProductFormModal
        show={showModal}
        onClose={closeModal}
        onSave={saveProduct}
        initialValues={editing || {}}
        mode={editing ? 'edit' : 'create'}
      />
      {loading ? (
        <div>Cargando...</div>
      ) : (
        <div className="card card-modern">
          <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>ID</th>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Precio</th>
                <th>Stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id || p._id}>
                  <td>{p.id || p._id}</td>
                  <td>
                    <img
                      src={(p.imageUrl && (/^(http|\/)/.test(String(p.imageUrl)) ? p.imageUrl : `/Images/${String(p.imageUrl).trim()}`)) || `/Images/${String(p.name).trim()}.png`}
                      alt={p.name}
                      style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8 }}
                      onError={(e) => {
                        const t = e.currentTarget
                        const tried = Number(t.dataset.try || 0)
                        const base = (p.imageUrl ? String(p.imageUrl).trim().replace(/\.[^/.]+$/, '') : String(p.name).trim())
                        const exts = ['png', 'jpg', 'jpeg', 'webp']
                        if (tried < exts.length) {
                          t.dataset.try = tried + 1
                          t.src = `/Images/${base}.${exts[tried]}`
                        } else {
                          t.src = placeholder
                        }
                      }}
                    />
                  </td>
                  <td>{p.name}</td>
                  <td>{formatter.format(p.price || 0)}</td>
                  <td>{p.stock ?? 0}</td>
                  <td>
                    <button className="btn btn-sm btn-brown me-2" onClick={() => openEdit(p)}>Editar</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => removeProduct(p.id || p._id)}>Borrar</button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan="6">No hay productos</td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminProductsPage
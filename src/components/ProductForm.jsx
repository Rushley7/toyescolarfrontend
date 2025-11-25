import { useEffect, useMemo, useState } from 'react'
import Swal from 'sweetalert2'
import api from '../services/api.js'

function ProductForm({ initialValues = {}, onSubmit }) {
  const [name, setName] = useState(initialValues.name || '')
  const [description, setDescription] = useState(initialValues.description || '')
  const [price, setPrice] = useState(initialValues.price || 0)
  const [stock, setStock] = useState(initialValues.stock || 0)
  const [category, setCategory] = useState(initialValues.category || 'Escolar')
  const [imageUrl, setImageUrl] = useState(initialValues.imageUrl || '')
  const [preview, setPreview] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setPreview(() => {
      const s = String(imageUrl || '').trim()
      if (!s) return ''
      if (s.startsWith('http') || s.startsWith('/')) return s
      return `/Images/${s}`
    })
  }, [imageUrl])

  const canSubmit = useMemo(() => {
    return name.trim().length > 0 && Number(price) >= 0 && Number(stock) >= 0
  }, [name, price, stock])

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png')
    if (!isPng) {
      Swal.fire({ icon: 'warning', title: 'Solo PNG', text: 'Selecciona una imagen .png' })
      return
    }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await api.post('/assets/upload', fd)
      const url = res?.data?.url || res?.data?.path || res?.data?.filename || ''
      setImageUrl(url)
      const s = String(url || '').trim()
      setPreview(s ? (s.startsWith('http') || s.startsWith('/') ? s : `/Images/${s}`) : '')
      Swal.fire({ icon: 'success', title: 'Imagen subida', timer: 900, showConfirmButton: false })
    } catch (err) {
      const status = err?.response?.status
      const backendMsg = err?.response?.data?.error || err?.response?.data?.message
      const text = backendMsg ? `${backendMsg} (HTTP ${status ?? 'N/A'})` : `No disponible (HTTP ${status ?? 'N/A'})`
      Swal.fire({ icon: 'error', title: 'No se pudo subir', text })
    } finally {
      setLoading(false)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!canSubmit || loading) return
    const payload = { name, description, price: Number(price), stock: Number(stock), category, imageUrl }
    await onSubmit(payload)
  }

  return (
    <form onSubmit={submit} className="row g-3">
      <div className="col-md-6">
        <label className="form-label">Nombre</label>
        <input className="form-control" value={name} onChange={e => setName(e.target.value)} required />
      </div>
      <div className="col-md-6">
        <label className="form-label">Categoría</label>
        <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
          <option>Escolar</option>
          <option>Arte</option>
          <option>Juguetes</option>
        </select>
      </div>
      <div className="col-12">
        <label className="form-label">Descripción</label>
        <textarea className="form-control" rows={3} value={description} onChange={e => setDescription(e.target.value)} />
      </div>
      <div className="col-md-4">
        <label className="form-label">Precio</label>
        <input type="number" min={0} className="form-control" value={price} onChange={e => setPrice(e.target.value)} required />
      </div>
      <div className="col-md-4">
        <label className="form-label">Stock</label>
        <input type="number" min={0} className="form-control" value={stock} onChange={e => setStock(e.target.value)} required />
      </div>
      <div className="col-md-4">
        <label className="form-label">Imagen PNG</label>
        <input type="file" accept="image/png" className="form-control" onChange={handleFileChange} />
      </div>
      <div className="col-12 d-flex align-items-center gap-3">
        {preview && (
          <img src={preview} alt="Vista previa" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 8 }} />
        )}
        <button className="btn btn-brown" disabled={!canSubmit || loading}>{loading ? 'Subiendo...' : 'Guardar'}</button>
      </div>
    </form>
  )
}

export default ProductForm
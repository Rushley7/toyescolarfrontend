import { useEffect, useMemo, useState } from 'react'
import api from '../services/api.js'

const storageFiles = [
  'Atril arte.png',
  'Block de hojas.png',
  'Cuaderno Colon.png',
  'Destacadores.png',
  'Goma borrar.png',
  'Kit DIY.png',
  'Lapiz Grafito.png',
  'Masa Arena.png',
  'Mezclador.png',
  'Plasticina.png',
  'Puzzle mundo.png',
  'Set Geometria.png',
  'Set Pinceles.png',
  'Slime Space.png',
  'Temperas.png'
]

function ProductFormModal({ show, onClose, onSave, initialValues = {}, mode = 'create' }) {
  const [name, setName] = useState(initialValues.name || '')
  const [description, setDescription] = useState(initialValues.description || '')
  const [price, setPrice] = useState(initialValues.price || 0)
  const [stock, setStock] = useState(initialValues.stock || 0)
  const [category, setCategory] = useState(initialValues.category || 'Escolar')
  const [imageUrl, setImageUrl] = useState(initialValues.imageUrl || '')
  const [origin, setOrigin] = useState('storage')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    setName(initialValues.name || '')
    setDescription(initialValues.description || '')
    setPrice(initialValues.price || 0)
    setStock(initialValues.stock || 0)
    setCategory(initialValues.category || 'Escolar')
    setImageUrl(initialValues.imageUrl || '')
  }, [initialValues])

  const preview = useMemo(() => {
    const s = String(imageUrl || '').trim()
    if (!s) return ''
    if (s.startsWith('http') || s.startsWith('/')) return s
    return `/Images/${s}`
  }, [imageUrl])

  const canSubmit = useMemo(() => {
    return name.trim().length > 0 && Number(price) >= 0 && Number(stock) >= 0 && !uploading
  }, [name, price, stock, uploading])

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    const isPng = file.type === 'image/png' || String(file.name || '').toLowerCase().endsWith('.png')
    if (!isPng) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await api.post('/assets/upload', fd)
      const url = res?.data?.url || res?.data?.path || res?.data?.filename || ''
      setImageUrl(url)
    } catch {
      setImageUrl('')
    } finally {
      setUploading(false)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!canSubmit) return
    const payload = { name, description, price: Number(price), stock: Number(stock), category, imageUrl }
    await onSave(payload)
    onClose()
  }

  if (!show) return null

  return (
    <div className="position-fixed top-0 start-0 w-100 h-100" style={{ background: 'rgba(0,0,0,0.35)', zIndex: 1050 }}>
      <div className="container h-100 d-flex align-items-center justify-content-center">
        <div className="card card-modern" style={{ width: '100%', maxWidth: 760 }}>
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="mb-0 text-brown" style={{ fontWeight: 700 }}>{mode === 'create' ? 'Crear Nuevo Producto' : 'Editar Producto'}</h4>
              <button className="btn btn-outline-secondary btn-sm" onClick={onClose}>Cerrar</button>
            </div>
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
                <label className="form-label">Origen de Imagen</label>
                <select className="form-select" value={origin} onChange={e => setOrigin(e.target.value)}>
                  <option value="file">PNG Local</option>
                  <option value="url">URL Externa</option>
                  <option value="storage">Almacén</option>
                </select>
              </div>
              {origin === 'file' && (
                <div className="col-12">
                  <label className="form-label">Imagen PNG</label>
                  <input type="file" accept="image/png" className="form-control" onChange={handleFileChange} />
                </div>
              )}
              {origin === 'url' && (
                <div className="col-12">
                  <label className="form-label">URL de imagen</label>
                  <input type="url" placeholder="https://..." className="form-control" value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
                </div>
              )}
              {origin === 'storage' && (
                <div className="col-12">
                  <label className="form-label">Archivo en Almacén</label>
                  <select className="form-select" value={imageUrl} onChange={e => setImageUrl(e.target.value)}>
                    <option value="">Selecciona...</option>
                    {storageFiles.map(f => (
                      <option value={f} key={f}>{f}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="col-12 d-flex align-items-center gap-3">
                {preview && (
                  <img src={preview} alt="Vista previa" style={{ width: 160, height: 110, objectFit: 'cover', borderRadius: 8 }} />
                )}
                <button className="btn btn-brown" disabled={!canSubmit || uploading}>{uploading ? 'Subiendo...' : (mode === 'create' ? 'Crear' : 'Guardar')}</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductFormModal
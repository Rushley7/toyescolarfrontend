import { useState } from 'react'
import Swal from 'sweetalert2'

function ContactPage() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [type, setType] = useState('soporte')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) {
      Swal.fire({ icon: 'info', title: 'Completa todos los campos' })
      return
    }
    setLoading(true)
    try {
      await new Promise((r) => setTimeout(r, 800))
      await Swal.fire({ icon: 'success', title: '¡Mensaje recibido!', text: 'Recibirá una respuesta pronto! :D', timer: 1800, showConfirmButton: false })
      setEmail(''); setName(''); setType('soporte'); setMessage('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <div className="card card-modern">
            <div className="card-body">
              <h1 className="mb-3 text-brown" style={{ fontWeight: 700 }}>Contacto</h1>
              <p className="text-muted mb-4">¿Necesitas ayuda o tienes una sugerencia? Envíanos tu mensaje.</p>
              <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Nombre</label>
                  <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Tipo</label>
                  <select className="form-select" value={type} onChange={e => setType(e.target.value)}>
                    <option value="soporte">Soporte</option>
                    <option value="pedido">Problema con pedido</option>
                    <option value="sugerencia">Sugerencia</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label">Mensaje</label>
                  <textarea className="form-control" rows="5" value={message} onChange={e => setMessage(e.target.value)} />
                </div>
                <div className="col-12 d-flex gap-2">
                  <button className="btn btn-brown" disabled={loading}>{loading ? 'Enviando…' : 'Enviar'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-5">
          <div className="card card-modern h-100">
            <div className="card-body">
              <h5 className="mb-3">Información</h5>
              <ul className="list-unstyled d-flex flex-column gap-2 mb-3">
                <li>📧 contacto@toysescolar.cl</li>
                <li>📞 +56 9 1234 5678</li>
                <li>📍 Santiago, Chile</li>
              </ul>
              <p className="text-muted">Te responderemos dentro de 24–48 horas hábiles.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContactPage
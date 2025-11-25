import React from 'react'

function Footer() {
  return (
    <footer className="mt-5 border-top" style={{ background: '#fff' }}>
      <div className="container py-4">
        <div className="row align-items-start g-4">
          <div className="col-12 col-md-5 d-flex align-items-center">
            <span className="fs-3 fw-bold text-brown" style={{ fontWeight: 700 }}>
              🧸 Toy's Escolar
            </span>
          </div>
          <div className="col-12 col-md-7">
            <div className="p-3 rounded-3 bg-light">
              <div className="fw-bold" style={{ fontSize: '1.1rem' }}>Información</div>
              <div className="mt-2" style={{ fontSize: '1.06rem' }}>
                <div>📧 contacto@toysescolar.cl</div>
                <div>📞 +56 9 1234 5678</div>
                <div>📍 Santiago, Chile</div>
                <div className="text-muted mt-1">Te responderemos dentro de 24–48 horas hábiles.</div>
              </div>
            </div>
          </div>
        </div>

        <div className="row mt-4">
          <div className="col-12">
            <div className="fw-bold mb-3">De los envíos de sus productos se encargan:</div>
            <div className="d-flex align-items-center gap-4 flex-wrap">
              <div className="d-flex align-items-center gap-2 rounded-pill bg-light px-3 py-2 shadow-sm">
                <img
                  src={import.meta.env.BASE_URL + 'images/chilexpress.png'}
                  alt="Chilexpress"
                  style={{ height: 56, width: 'auto', objectFit: 'contain' }}
                  onError={(e) => {
                    if (!e.currentTarget.dataset.fallback) {
                      e.currentTarget.dataset.fallback = '1'
                      e.currentTarget.src = '/Images/chilexpress.png'
                    } else {
                      e.currentTarget.src = 'https://placehold.co/120x40?text=Chilexpress'
                    }
                  }}
                />
                <span className="fw-semibold" style={{ fontSize: '1.06rem' }}>Chilexpress</span>
              </div>
              <div className="d-flex align-items-center gap-2 rounded-pill bg-light px-3 py-2 shadow-sm">
                <img
                  src={import.meta.env.BASE_URL + 'images/correoschile.png'}
                  alt="Correos de Chile"
                  style={{ height: 56, width: 'auto', objectFit: 'contain' }}
                  onError={(e) => {
                    if (!e.currentTarget.dataset.fallback) {
                      e.currentTarget.dataset.fallback = '1'
                      e.currentTarget.src = '/Images/correoschile.png'
                    } else {
                      e.currentTarget.src = 'https://placehold.co/140x40?text=Correos+de+Chile'
                    }
                  }}
                />
                <span className="fw-semibold" style={{ fontSize: '1.06rem' }}>Correos de Chile</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
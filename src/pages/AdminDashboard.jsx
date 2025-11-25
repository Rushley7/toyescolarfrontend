import { Link } from 'react-router-dom'

function AdminDashboard() {
  return (
    <div className="container py-4">
      <h1 className="mb-2 text-brown" style={{ fontWeight: 700 }}>Panel de Control</h1>
      <p className="text-muted mb-4">Bienvenido, Admin. Selecciona una sección para gestionar la tienda.</p>
      <div className="row g-4">
        <div className="col-12 col-md-4">
          <div className="card h-100 card-modern">
            <div className="card-body d-flex flex-column">
              <h5 className="card-title">Gestionar Usuarios</h5>
              <p className="card-text">Alta, baja y bloqueo de usuarios.</p>
              <Link to="/admin/users" className="btn btn-brown mt-auto">Entrar</Link>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card h-100 card-modern">
            <div className="card-body d-flex flex-column">
              <h5 className="card-title">Gestionar Productos</h5>
              <p className="card-text">Crear, editar y eliminar productos.</p>
              <Link to="/admin/products" className="btn btn-brown mt-auto">Entrar</Link>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card h-100 card-modern">
            <div className="card-body d-flex flex-column">
              <h5 className="card-title">Gestionar Ventas</h5>
              <p className="card-text">Revisar y procesar pedidos.</p>
              <Link to="/admin/orders" className="btn btn-warning mt-auto">Entrar</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
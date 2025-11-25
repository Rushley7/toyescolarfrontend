import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'

function Navbar() {
  const { isAuthenticated, isAdmin, logout } = useAuth()
  const { count } = useCart()

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-brown">
      <div className="container">
        <Link className="navbar-brand fs-3 fw-bold" to="/">🧸 Toy's Escolar</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarMain">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarMain">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center">
            <li className="nav-item">
              <NavLink className="nav-link" to="/">Tienda</NavLink>
            </li>
            {isAdmin && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/admin/dashboard">Panel Administrativo</NavLink>
              </li>
            )}
            <li className="nav-item">
              <NavLink className="nav-link" to="/contact">Contacto</NavLink>
            </li>
            {isAuthenticated && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/my-orders">Mis Órdenes</NavLink>
              </li>
            )}
            <li className="nav-item">
              <NavLink className="nav-link d-flex align-items-center gap-2" to="/cart">
                <span>🛒 Carrito</span>
                <span className="badge rounded-pill bg-light text-warning">{count}</span>
              </NavLink>
            </li>
            <li className="nav-item ms-lg-2">
              {isAuthenticated ? (
                <button className="btn btn-outline-light btn-sm" onClick={logout}>Salir</button>
              ) : (
                <NavLink className="btn btn-outline-light btn-sm" to="/login">Ingresar</NavLink>
              )}
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
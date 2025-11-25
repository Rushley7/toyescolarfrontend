import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import HomePage from '../pages/HomePage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import RegisterPage from '../pages/RegisterPage.jsx'
import AdminUsersPage from '../pages/AdminUsersPage.jsx'
import CartPage from '../pages/CartPage.jsx'
import ContactPage from '../pages/ContactPage.jsx'
import AdminDashboard from '../pages/AdminDashboard.jsx'
import AdminProductsPage from '../pages/AdminProductsPage.jsx'
import AdminOrdersPage from '../pages/AdminOrdersPage.jsx'
import ProductDetailPage from '../pages/ProductDetailPage.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import CheckoutPage from '../pages/CheckoutPage.jsx'
import ClientOrdersPage from '../pages/ClientOrdersPage.jsx'
import OrderDetailPage from '../pages/OrderDetailPage.jsx'

function PrivateRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <RouterLayout />
    </BrowserRouter>
  )
}

function RouterLayout() {
  const location = useLocation()
  const showFooter = ['/', '/contact', '/cart'].includes(location.pathname)
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <div className="flex-grow-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/my-orders" element={<ClientOrdersPage />} />
          <Route path="/my-orders/:orderId" element={<OrderDetailPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute>
                <AdminUsersPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <PrivateRoute>
                <AdminProductsPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <PrivateRoute>
                <AdminOrdersPage />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      {showFooter && <Footer />}
    </div>
  )
}

export default AppRouter
import { createContext, useContext, useEffect, useState } from 'react'
import { jwtDecode } from 'jwt-decode'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const storedToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const storedRole = typeof window !== 'undefined' ? localStorage.getItem('role') : ''
  const [token, setToken] = useState(storedToken)
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('token')
    const roleStored = localStorage.getItem('role') || ''
    if (stored) {
      setToken(stored)
      try {
        const decoded = jwtDecode(stored)
        setUser(decoded)
        const role = decoded.role || decoded.authorities?.[0] || ''
        const upper = String(role || roleStored).toUpperCase()
        const isAdminCheck = upper === 'ADMIN' || upper === 'ROLE_ADMIN'
        setIsAdmin(isAdminCheck)
      } catch {
        setUser(null)
        const upper = String(roleStored).toUpperCase()
        const isAdminCheck = upper === 'ADMIN' || upper === 'ROLE_ADMIN'
        setIsAdmin(isAdminCheck)
      }
    }
  }, [])

  const login = (newToken) => {
    localStorage.setItem('token', newToken)
    setToken(newToken)
    try {
      const decoded = jwtDecode(newToken)
      setUser(decoded)
      const roleStored = localStorage.getItem('role') || ''
      const role = decoded.role || decoded.authorities?.[0] || ''
      const upper = String(role || roleStored).toUpperCase()
      const isAdminCheck = upper === 'ADMIN' || upper === 'ROLE_ADMIN'
      setIsAdmin(isAdminCheck)
    } catch {
      const roleStored = localStorage.getItem('role') || ''
      setUser(null)
      const upper = String(roleStored).toUpperCase()
      const isAdminCheck = upper === 'ADMIN' || upper === 'ROLE_ADMIN'
      setIsAdmin(isAdminCheck)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setIsAdmin(false)
  }

  const isAuthenticated = !!token

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated, isAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
import { createContext, useContext, useMemo, useReducer } from 'react'

const CartContext = createContext(null)

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const p = action.product
      const id = p.id ?? p._id
      const existing = state.items.find(i => i.id === id)
      const img = (() => {
        const u = p?.imageUrl || p?.image
        if (u) {
          const s = String(u).trim()
          if (!s) return ''
          if (s.startsWith('http') || s.startsWith('/')) return s
          return `/Images/${s}`
        }
        const name = p?.name ? String(p.name).trim() : ''
        return name ? `/Images/${name}.png` : ''
      })()
      let items
      if (existing) {
        items = state.items.map(i => i.id === id ? { ...i, quantity: i.quantity + (action.quantity || 1) } : i)
      } else {
        items = [...state.items, { id, name: p.name, price: p.price || 0, imageUrl: img, quantity: action.quantity || 1 }]
      }
      return { items }
    }
    case 'REMOVE': {
      return { items: state.items.filter(i => i.id !== action.id) }
    }
    case 'CLEAR': {
      return { items: [] }
    }
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, { items: [] })
  const total = useMemo(() => state.items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0), [state.items])
  const count = useMemo(() => state.items.reduce((s, i) => s + i.quantity, 0), [state.items])

  const addToCart = (product, quantity = 1) => dispatch({ type: 'ADD', product, quantity })
  const removeFromCart = (id) => dispatch({ type: 'REMOVE', id })
  const clearCart = () => dispatch({ type: 'CLEAR' })

  return (
    <CartContext.Provider value={{ items: state.items, cart: state.items, total, count, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
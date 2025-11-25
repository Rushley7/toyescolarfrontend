import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { CartProvider } from '../../context/CartContext.jsx'
import HomePage from '../HomePage.jsx'

vi.mock('../../services/api.js', () => ({
  default: {
    get: vi.fn(() => Promise.resolve({ data: [{ id: 1, name: 'Lápiz', price: 2990, imageUrl: null }] }))
  }
}))

function Wrapper({ children }) {
  return (
    <MemoryRouter>
      <CartProvider>{children}</CartProvider>
    </MemoryRouter>
  )
}

test('renderiza título y producto desde API', async () => {
  render(<HomePage />, { wrapper: Wrapper })
  await screen.findByText(/Vuelta a Clases/i)
  await waitFor(() => {
    expect(screen.getByText('Lápiz')).toBeInTheDocument()
  })
})
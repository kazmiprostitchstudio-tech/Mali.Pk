import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FiShoppingBag, FiTrash2 } from 'react-icons/fi'
import { api, jsonBody } from '../lib/api'
import { useAuth } from '../context/authContext'
import '../App.css'

const CART_KEY = 'malli.cart'

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function Marketplace() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedProductRef = useRef(searchParams.get('product'))
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState(readCart)
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [savedProducts, setSavedProducts] = useState(new Set())

  useEffect(() => {
    let active = true
    const requestedProduct = requestedProductRef.current
    api('/products')
      .then((result) => {
        if (!active) return
        setProducts(result.items)
        if (requestedProduct) {
          if (result.items.some((product) => product._id === requestedProduct)) {
            setCart((items) => {
              const current = items.find((item) => item.productId === requestedProduct)
              return current
                ? items.map((item) => item.productId === requestedProduct ? { ...item, quantity: item.quantity + 1 } : item)
                : [...items, { productId: requestedProduct, quantity: 1 }]
            })
          }
          setSearchParams((current) => {
            current.delete('product')
            return current
          }, { replace: true })
        }
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [setSearchParams])

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (!user) return
    let active = true
    api('/products/wishlist')
      .then((result) => {
        if (active) setSavedProducts(new Set(result.items.map((product) => product._id)))
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
    return () => { active = false }
  }, [user])

  const cartItems = useMemo(() => cart.map((entry) => ({
    ...entry,
    product: products.find((product) => product._id === entry.productId)
  })).filter((entry) => entry.product), [cart, products])

  const total = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  const addToCart = (productId) => {
    setNotice('')
    setCart((items) => {
      const current = items.find((item) => item.productId === productId)
      return current
        ? items.map((item) => item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item)
        : [...items, { productId, quantity: 1 }]
    })
  }

  const toggleWishlist = async (productId) => {
    if (!user) {
      navigate('/login')
      return
    }
    setError('')
    try {
      const result = await api(`/products/${productId}/wishlist`, { method: 'PUT' })
      setSavedProducts((saved) => {
        const next = new Set(saved)
        if (result.saved) next.add(productId)
        else next.delete(productId)
        return next
      })
      setNotice(result.message)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const placeOrder = async (event) => {
    event.preventDefault()
    if (!user) {
      navigate('/login', { state: { from: '/marketplace' } })
      return
    }
    if (user.role !== 'customer') {
      setError('Only customer accounts can place orders.')
      return
    }
    setSubmitting(true)
    setError('')
    setNotice('')
    try {
      const result = await api('/orders', {
        method: 'POST',
        body: jsonBody({
          items: cartItems.map(({ productId, quantity }) => ({ productId, quantity })),
          shippingAddress: address
        })
      })
      setCart([])
      setAddress('')
      setNotice(`Order ${result.order._id} placed successfully. Payment method: cash on delivery.`)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="marketplace-page">
      <header className="marketplace-heading">
        <span className="section-tag">MALI.PK MARKETPLACE</span>
        <h1>Plants and garden essentials from local nurseries.</h1>
        <p>Product availability and prices are provided by approved vendors.</p>
        <Link to="/community">Visit the gardening community</Link>
      </header>

      {error && <p role="alert" className="marketplace-message error">{error}</p>}
      {notice && <p role="status" className="marketplace-message">{notice}</p>}
      {loading && <p role="status">Loading products…</p>}
      {!loading && !error && products.length === 0 && <p>No products are currently listed by approved vendors.</p>}

      <section className="marketplace-products" aria-label="Available products">
        {products.map((product) => (
          <article className="marketplace-product" key={product._id}>
            <img src={product.images?.[0] || '/favicon.svg'} alt={product.name} />
            <div>
              <span>{product.category}</span>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <strong>Rs. {Number(product.price).toLocaleString('en-PK')}</strong>
              <small>{product.stock} in stock</small>
              <button type="button" disabled={product.stock < 1} onClick={() => addToCart(product._id)}>
                <FiShoppingBag /> Add to cart
              </button>
              <button type="button" onClick={() => toggleWishlist(product._id)}>
                {user && savedProducts.has(product._id) ? 'Remove from wishlist' : 'Save to wishlist'}
              </button>
            </div>
          </article>
        ))}
      </section>

      <section className="marketplace-cart" aria-label="Shopping cart">
        <h2>Your cart ({cartItems.length})</h2>
        {cartItems.length === 0 && <p>Your cart is empty.</p>}
        {cartItems.map(({ product, productId, quantity }) => (
          <div className="marketplace-cart-item" key={productId}>
            <span>{product.name} × {quantity}</span>
            <strong>Rs. {(product.price * quantity).toLocaleString('en-PK')}</strong>
            <button type="button" aria-label={`Remove ${product.name} from cart`} onClick={() => setCart((items) => items.filter((item) => item.productId !== productId))}>
              <FiTrash2 />
            </button>
          </div>
        ))}
        {cartItems.length > 0 && (
          <form onSubmit={placeOrder}>
            <label htmlFor="shipping-address">Delivery address</label>
            <textarea id="shipping-address" value={address} onChange={(event) => setAddress(event.target.value)} required maxLength={1000} />
            <p>Total: <strong>Rs. {total.toLocaleString('en-PK')}</strong> · Cash on delivery</p>
            <button type="submit" disabled={submitting}>{submitting ? 'Placing order…' : user ? 'Place order' : 'Sign in to place order'}</button>
          </form>
        )}
      </section>
    </main>
  )
}

export default Marketplace

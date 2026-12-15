import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FiShoppingBag, FiTrash2 } from 'react-icons/fi'
import { api, jsonBody } from '../lib/api'
import { useAuth } from '../context/authContext'
import GuestCheckoutModal from '../components/GuestCheckoutModal'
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
  const { user, loading: authLoading } = useAuth()
  const [products, setProducts] = useState([])
  const [paymentMethods, setPaymentMethods] = useState([])
  const [paymentMethodsLoading, setPaymentMethodsLoading] = useState(true)
  const [paymentMethod, setPaymentMethod] = useState('cash-on-delivery')
  const [transferPayment, setTransferPayment] = useState(null)
  const [paymentReference, setPaymentReference] = useState('')
  const [cart, setCart] = useState(readCart)
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [gatewayPayment, setGatewayPayment] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [savedProducts, setSavedProducts] = useState(new Set())
  const [showGuestCheckout, setShowGuestCheckout] = useState(false)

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
    let active = true
    api('/payments/methods')
      .then((result) => {
        if (!active) return
        setPaymentMethods(result.methods || [])
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setPaymentMethodsLoading(false) })
    return () => { active = false }
  }, [])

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

  const safepayOrderId = searchParams.get('payment_order')
  const safepayCancelled = searchParams.get('payment_result') === 'cancelled'

  useEffect(() => {
    if (!safepayOrderId || authLoading) return
    if (!user) return

    let active = true
    let timer
    let attempts = 0
    const refreshPaymentStatus = async () => {
      try {
        const result = await api(`/payments/${safepayOrderId}/status`)
        if (!active) return
        setGatewayPayment(result.payment)
        if (result.payment.status === 'paid') {
          setError('')
          setNotice(`Payment for order ${result.payment.orderId} is confirmed.`)
          return
        }
        if (result.payment.status === 'failed') {
          setNotice('Safepay did not complete this payment. You can try again below.')
          return
        }
        if (safepayCancelled) {
          setNotice('Checkout was canceled. Your order is unpaid; continue checkout below when ready.')
        } else if (attempts >= 9) {
          setNotice('Safepay is still confirming this payment. You can check again shortly.')
          return
        }
        attempts += 1
        timer = setTimeout(refreshPaymentStatus, 2000)
      } catch (requestError) {
        if (active) setError(requestError.message)
      }
    }
    refreshPaymentStatus()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [safepayOrderId, safepayCancelled, authLoading, user])

  const cartItems = useMemo(() => cart.map((entry) => ({
    ...entry,
    product: products.find((product) => product._id === entry.productId)
  })).filter((entry) => entry.product), [cart, products])

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const deliveryFee = subtotal >= 2000 || subtotal === 0 ? 0 : 200
  const total = subtotal + deliveryFee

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
          shippingAddress: address,
          paymentMethod
        })
      })
      if (paymentMethod === 'safepay') {
        if (typeof result.payment?.checkoutUrl !== 'string') {
          throw new Error('Safepay did not return a checkout link. Your order was not cleared from the cart.')
        }
        setCart([])
        setAddress('')
        window.location.assign(result.payment.checkoutUrl)
        return
      }
      setCart([])
      setAddress('')
      setPaymentReference('')
      if (paymentMethod === 'cash-on-delivery') {
        setTransferPayment(null)
        setNotice(`Order ${result.order._id} placed. Pay cash when it is delivered.`)
      } else {
        setTransferPayment(result)
        setNotice(`Order ${result.order._id} created. Complete the transfer and submit its reference below.`)
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const continueSafepayCheckout = async () => {
    if (!gatewayPayment?.orderId) return
    setSubmitting(true)
    setError('')
    try {
      const result = await api(`/payments/${gatewayPayment.orderId}/checkout`, { method: 'POST' })
      if (typeof result.checkoutUrl !== 'string') throw new Error('Safepay did not return a checkout link.')
      window.location.assign(result.checkoutUrl)
    } catch (requestError) {
      setError(requestError.message)
      setSubmitting(false)
    }
  }

  const submitPaymentReference = async (event) => {
    event.preventDefault()
    if (!transferPayment?.order?._id) return
    setSubmitting(true)
    setError('')
    try {
      const result = await api(`/payments/${transferPayment.order._id}/reference`, {
        method: 'POST',
        body: jsonBody({ reference: paymentReference })
      })
      setTransferPayment((current) => ({
        ...current,
        payment: { ...current.payment, status: result.payment.status }
      }))
      setPaymentReference('')
      setNotice(result.message || 'Payment reference submitted for review.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="marketplace-page">
      {showGuestCheckout && (
        <GuestCheckoutModal
          cart={cartItems.map(({ productId, quantity, product }) => ({
            ...product,
            _id: productId,
            qty: quantity
          }))}
          paymentMethods={paymentMethods}
          paymentMethodsLoading={paymentMethodsLoading}
          onRemoveItem={(productId) => setCart((items) => items.filter((item) => item.productId !== productId))}
          onClearCart={() => setCart([])}
          onClose={() => setShowGuestCheckout(false)}
        />
      )}
      <header className="marketplace-heading">
        <span className="section-tag">MALI.PK MARKETPLACE</span>
        <h1>Plants and garden essentials from local nurseries.</h1>
        <p>Product availability and prices are provided by approved vendors.</p>
        <Link to="/community">Visit the gardening community</Link>
      </header>

      {error && <p role="alert" className="marketplace-message error">{error}</p>}
      {notice && <p role="status" className="marketplace-message">{notice}</p>}
      {!notice && safepayOrderId && !authLoading && !user && (
        <p role="status" className="marketplace-message">Sign in again to check the status of your Safepay order.</p>
      )}
      {gatewayPayment && (
        <section className="transfer-payment-panel" aria-label="Safepay payment status">
          <h2>Safepay payment</h2>
          <p>Order <strong>#{String(gatewayPayment.orderId).slice(-8).toUpperCase()}</strong> · {gatewayPayment.status}</p>
          {gatewayPayment.status !== 'paid' && (
            <button type="button" onClick={continueSafepayCheckout} disabled={submitting}>
              {submitting ? 'Opening checkout…' : gatewayPayment.status === 'failed' ? 'Try Safepay again' : 'Continue secure checkout'}
            </button>
          )}
        </section>
      )}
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
          <button
            type="button"
            className="marketplace-guest-checkout"
            onClick={() => setShowGuestCheckout(true)}
          >
            Checkout as guest
          </button>
        )}
        {cartItems.length > 0 && (
          <form onSubmit={placeOrder}>
            <label htmlFor="shipping-address">Delivery address</label>
            <textarea id="shipping-address" value={address} onChange={(event) => setAddress(event.target.value)} required maxLength={1000} />
            <fieldset className="payment-method-options">
              <legend>Choose payment method</legend>
              {paymentMethods.map((method) => (
                <label className="payment-method-option" key={method.id}>
                  <input type="radio" name="payment-method" value={method.id} checked={paymentMethod === method.id} onChange={() => setPaymentMethod(method.id)} />
                  <span>
                    <strong>{method.label}</strong>
                    {method.id === 'safepay'
                      ? <small>Pay securely through Safepay hosted checkout.</small>
                      : method.id !== 'cash-on-delivery' && <small>Transfer manually, then submit the transaction reference for admin review.</small>}
                  </span>
                </label>
              ))}
            </fieldset>
            <p>Subtotal: <strong>Rs. {subtotal.toLocaleString('en-PK')}</strong> · Delivery: {deliveryFee ? `Rs. ${deliveryFee}` : 'FREE'} · Total: <strong>Rs. {total.toLocaleString('en-PK')}</strong> · {paymentMethods.find((method) => method.id === paymentMethod)?.label || 'Loading payment options…'}</p>
            <button type="submit" disabled={submitting}>{submitting ? 'Placing order…' : user ? 'Place order' : 'Sign in to place order'}</button>
          </form>
        )}
        {transferPayment && (
          <div className="transfer-payment-panel">
            <h3>Complete your transfer</h3>
            <p>Order <strong>#{String(transferPayment.order._id).slice(-8).toUpperCase()}</strong> · Rs. {Number(transferPayment.payment.amount).toLocaleString('en-PK')}</p>
            <p className="transfer-method">{paymentMethods.find((method) => method.id === transferPayment.payment.method)?.label}</p>
            {transferPayment.payment.instructions ? (
              <dl className="transfer-details">
                {transferPayment.payment.instructions.bankName && <><dt>Bank</dt><dd>{transferPayment.payment.instructions.bankName}</dd></>}
                <dt>Account title</dt><dd>{transferPayment.payment.instructions.accountName}</dd>
                <dt>Account / wallet number</dt><dd>{transferPayment.payment.instructions.accountNumber}</dd>
                {transferPayment.payment.instructions.iban && <><dt>IBAN</dt><dd>{transferPayment.payment.instructions.iban}</dd></>}
              </dl>
            ) : <p>Transfer instructions are unavailable. Contact support before paying.</p>}
            {transferPayment.payment.status === 'awaiting-review' ? (
              <p className="transfer-pending" role="status">Reference submitted. Payment is waiting for admin verification.</p>
            ) : (
              <form onSubmit={submitPaymentReference}>
                <label htmlFor="payment-reference">Bank / wallet transaction reference</label>
                <input id="payment-reference" value={paymentReference} onChange={(event) => setPaymentReference(event.target.value)} minLength="4" maxLength="120" required />
                <button type="submit" disabled={submitting || !transferPayment.payment.instructions}>{submitting ? 'Submitting…' : 'Submit reference for review'}</button>
              </form>
            )}
          </div>
        )}
      </section>
    </main>
  )
}

export default Marketplace

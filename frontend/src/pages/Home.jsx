import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../context/authContext'
import HireMaliModal from '../components/HireMaliModal'
import GuestCheckoutModal from '../components/GuestCheckoutModal'
import { formatPhoneNumber, openWhatsAppChat } from '../utils/whatsapp'
import './Home.css'

const CART_KEY = 'malli.cart'
const PRODUCT_PAGE_SIZE = 50

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(saved)
      ? saved.filter((item) => item && typeof item.productId === 'string' && Number.isInteger(item.quantity) && item.quantity > 0)
      : []
  } catch {
    return []
  }
}

async function loadProducts() {
  const firstPage = await api(`/products?limit=${PRODUCT_PAGE_SIZE}&page=1`)
  if (!Array.isArray(firstPage.items)) throw new Error('The product catalog returned an invalid response.')

  const pageCount = Math.max(1, Number(firstPage.pages) || 1)
  const additionalPages = await Promise.all(
    Array.from({ length: pageCount - 1 }, (_, index) =>
      api(`/products?limit=${PRODUCT_PAGE_SIZE}&page=${index + 2}`)
    )
  )
  if (additionalPages.some((page) => !Array.isArray(page.items))) {
    throw new Error('The product catalog returned an invalid response.')
  }
  return firstPage.items.concat(...additionalPages.map((page) => page.items))
}

async function loadProviders(role) {
  const firstPage = await api(`/users?role=${encodeURIComponent(role)}&limit=${PRODUCT_PAGE_SIZE}&page=1`)
  if (!Array.isArray(firstPage.items)) throw new Error('The provider directory returned an invalid response.')

  const pageCount = Math.max(1, Number(firstPage.pages) || 1)
  const additionalPages = await Promise.all(
    Array.from({ length: pageCount - 1 }, (_, index) =>
      api(`/users?role=${encodeURIComponent(role)}&limit=${PRODUCT_PAGE_SIZE}&page=${index + 2}`)
    )
  )
  if (additionalPages.some((page) => !Array.isArray(page.items))) {
    throw new Error('The provider directory returned an invalid response.')
  }
  return firstPage.items.concat(...additionalPages.map((page) => page.items))
}

function providerName(provider) {
  return provider.name || provider.fullName || provider.businessName || 'Approved professional'
}

function providerCity(provider) {
  return provider.city || provider.provider?.city || ''
}

function providerAvatar(provider) {
  return provider.avatar || provider.provider?.avatar || provider.profilePhoto || provider.provider?.profilePhoto || '/favicon.svg'
}

function providerRating(provider) {
  const rating = Number(provider.rating ?? provider.provider?.rating)
  return Number.isFinite(rating) && rating > 0 ? rating.toFixed(1) : 'New'
}

function validMapsUrl(url, fallback) {
  try {
    const parsedUrl = new URL(url)
    if (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') return parsedUrl.href
  } catch {
    // Use a generated Google Maps search URL when no valid URL is configured.
  }
  return fallback
}

function Home() {
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [gardeners, setGardeners] = useState([])
  const [nurseries, setNurseries] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadErrors, setLoadErrors] = useState({})
  const [paymentMethods, setPaymentMethods] = useState([])
  const [paymentMethodsLoading, setPaymentMethodsLoading] = useState(true)
  const [paymentMethodsError, setPaymentMethodsError] = useState('')
  const [selectedGardener, setSelectedGardener] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [cart, setCart] = useState(readCart)

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    let active = true
    async function loadMarketplaceData() {
      const results = await Promise.allSettled([
        loadProviders('gardener'),
        loadProviders('vendor'),
        loadProducts()
      ])
      if (!active) return

      const errors = {}
      const applyResult = (result, key, label, setter) => {
        if (result.status === 'rejected') {
          errors[key] = `Unable to load ${label}: ${result.reason?.message || 'Please try again.'}`
          setter([])
          return
        }
        const items = result.value
        if (!Array.isArray(items)) {
          errors[key] = `Unable to load ${label}: the server returned an invalid response.`
          setter([])
          return
        }
        setter(items)
      }

      applyResult(results[0], 'gardeners', 'gardeners', setGardeners)
      applyResult(results[1], 'nurseries', 'nurseries', setNurseries)
      applyResult(results[2], 'products', 'products', setProducts)
      setLoadErrors(errors)
      setLoading(false)
    }

    loadMarketplaceData()
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    api('/payments/methods')
      .then((result) => {
        if (active) setPaymentMethods(result.methods || [])
      })
      .catch((requestError) => {
        if (active) setPaymentMethodsError(requestError.message)
      })
      .finally(() => {
        if (active) setPaymentMethodsLoading(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  const cartItems = useMemo(() => cart.flatMap((entry) => {
    const product = products.find((item) => item._id === entry.productId)
    return product ? [{ ...product, qty: entry.quantity }] : []
  }), [cart, products])

  const query = searchQuery.trim().toLowerCase()
  const filteredGardeners = gardeners.filter((gardener) =>
    !query ||
    providerName(gardener).toLowerCase().includes(query) ||
    providerCity(gardener).toLowerCase().includes(query) ||
    (gardener.specialization || gardener.provider?.specialization || '').toLowerCase().includes(query)
  )
  const filteredNurseries = nurseries.filter((nursery) =>
    !query ||
    providerName(nursery).toLowerCase().includes(query) ||
    (nursery.businessName || '').toLowerCase().includes(query) ||
    providerCity(nursery).toLowerCase().includes(query) ||
    (nursery.description || nursery.provider?.description || '').toLowerCase().includes(query)
  )
  const filteredProducts = products.filter((product) =>
    !query ||
    product.name?.toLowerCase().includes(query) ||
    product.category?.toLowerCase().includes(query)
  )

  const dashboardRoute = {
    gardener: '/provider-dashboard',
    nurseryvendor: '/provider-dashboard',
    plantdoctor: '/plant-doctor-dashboard',
    customer: '/customer-dashboard',
    admin: '/admin'
  }[user?.role] || '/login'
  const cartCount = cart.reduce((total, item) => total + Number(item.quantity || 0), 0)

  const addToCart = (product) => {
    setCart((items) => {
      const existing = items.find((item) => item.productId === product._id)
      return existing
        ? items.map((item) => item.productId === product._id
          ? { ...item, quantity: item.quantity + 1 }
          : item)
        : [...items, { productId: product._id, quantity: 1 }]
    })
    setToast(`${product.name} added to cart.`)
    setCartOpen(true)
  }

  const removeCartItem = (productId) => {
    setCart((items) => items.filter((item) => item.productId !== productId))
  }

  const nurseryMapsUrl = (nursery) => {
    const displayName = providerName(nursery)
    const city = providerCity(nursery)
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${displayName} ${city}`)}`
  }

  return (
    <div className="mali-home-wrapper">
      <header className="mali-top-navbar">
        <div className="mali-container mali-nav-inner">
          <Link className="mali-brand-logo" to="/" aria-label="Mali.pk home">
            <span className="mali-logo-icon" aria-hidden="true">🌿</span>
            <span>Mali.pk</span>
          </Link>

          <label className="mali-search-bar">
            <span className="mali-search-icon" aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search plants, nurseries, or gardeners..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Search marketplace"
            />
          </label>

          <div className="mali-nav-actions">
            <button type="button" className="mali-icon-btn mali-cart-icon" onClick={() => setCartOpen(true)} aria-label={`Shopping cart, ${cartCount} items`}>
              <span aria-hidden="true">🛒</span>
              {cartCount > 0 && <span className="mali-badge-count">{cartCount}</span>}
            </button>
            {user ? (
              <Link className="mali-account-link" to={dashboardRoute} title="Open your dashboard" aria-label={`Open dashboard for ${user.fullName || 'your account'}`}>
                <span aria-hidden="true">👤</span>
                <span>{user.fullName || 'My account'}</span>
              </Link>
            ) : (
              <>
                <Link className="mali-login-link" to="/login">Log in</Link>
                <Link className="mali-icon-btn mali-join-btn" to="/signup">Join Mali.pk</Link>
              </>
            )}
            <Link className="mali-doctor-pill" to="/plant-doctors">Plant Doctors <span aria-hidden="true">🩺</span></Link>
          </div>
        </div>

        <div className="mali-promo-strip">
          <div className="mali-container mali-promo-inner">
            <span>🚚 Free delivery on orders above PKR 2,000</span>
            <span className="mali-promo-divider" aria-hidden="true">|</span>
            <span>🌱 Discover approved gardeners and nursery partners across Pakistan</span>
          </div>
        </div>
      </header>

      {toast && <div className="mali-toast" role="status">{toast}</div>}

      <main className="mali-container mali-main-content">
        <section className="mali-section">
          <div className="mali-section-header">
            <div>
              <p className="mali-eyebrow">GREEN SPACES, GROWN TOGETHER</p>
              <h1>Hire Verified Pakistani Gardeners (Malis)</h1>
            </div>
            <Link className="mali-see-all" to="/find-a-gardener">See all gardeners <span aria-hidden="true">→</span></Link>
          </div>

          {loading ? (
            <div className="mali-loading-row" role="status">Loading approved gardeners…</div>
          ) : loadErrors.gardeners ? (
            <p className="mali-error-card" role="alert">{loadErrors.gardeners}</p>
          ) : filteredGardeners.length === 0 ? (
            <div className="mali-empty-card">No approved gardeners match your search yet.</div>
          ) : (
            <div className="mali-gardeners-strip">
              {filteredGardeners.map((gardener) => {
                const name = providerName(gardener)
                return (
                  <article key={gardener._id} className="mali-gardener-avatar-card">
                    <div className="mali-avatar-ring">
                      <img src={providerAvatar(gardener)} alt={name} />
                      {gardener.available !== false && <span className="mali-online-dot" aria-label="Available" />}
                      <span className="mali-100-verified">100% Verified</span>
                    </div>
                    <h2 className="mali-gardener-name">{name}</h2>
                    <p className="mali-gardener-detail">
                      {gardener.specialization || gardener.provider?.specialization || providerCity(gardener) || 'Gardening professional'}
                    </p>
                    <button type="button" className="mali-hire-btn" onClick={() => setSelectedGardener(gardener)}>
                      Hire Mali
                    </button>
                    {gardener.provider?.whatsappNumber && (
                      <button type="button" className="whatsapp-btn" onClick={(e) => {
                        e.stopPropagation()
                        const formattedNumber = formatPhoneNumber(gardener.provider.whatsappNumber)
                        openWhatsAppChat(formattedNumber, 'gardener', gardener.fullName)
                      }}>
                        Chat
                      </button>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <section className="mali-section">
          <div className="mali-section-header">
            <div>
              <p className="mali-eyebrow">LOCAL NURSERY PARTNERS</p>
              <h2>Verified Nurseries</h2>
            </div>
            <Link className="mali-see-all" to="/marketplace">Shop products <span aria-hidden="true">→</span></Link>
          </div>

          {loading ? (
            <div className="mali-loading-row" role="status">Loading nursery partners…</div>
          ) : loadErrors.nurseries ? (
            <p className="mali-error-card" role="alert">{loadErrors.nurseries}</p>
          ) : filteredNurseries.length === 0 ? (
            <div className="mali-empty-card">No approved nursery partners match your search yet.</div>
          ) : (
            <div className="mali-nurseries-grid">
              {filteredNurseries.map((nursery) => {
                const name = providerName(nursery)
                const city = providerCity(nursery)
                const mapsUrl = validMapsUrl(nursery.googleMapsUrl, nurseryMapsUrl(nursery))
                return (
                  <article key={nursery._id} className="mali-nursery-card">
                    <div className="mali-nursery-cover">
                      <img src={providerAvatar(nursery)} alt={nursery.businessName || name} />
                      <span className="mali-rating-badge">★ {providerRating(nursery)}</span>
                    </div>
                    <div className="mali-nursery-body">
                      <div className="mali-nursery-title-row">
                        <h3>{nursery.businessName || name}</h3>
                        {(nursery.isVerified || nursery.isApproved) && (
                          <span className="mali-verified-check" aria-label="Verified nursery partner">✓ Verified</span>
                        )}
                      </div>
                      {(nursery.description || nursery.provider?.description) && <p className="mali-nursery-description">{nursery.description || nursery.provider.description}</p>}
                      <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mali-maps-link">
                        View on Google Maps
                      </a>
                      {city && <p className="mali-nursery-city">📌 {city}</p>}
                      {nursery.provider?.whatsappNumber && (
                        <button type="button" className="whatsapp-btn" onClick={(e) => {
                          e.stopPropagation()
                          const formattedNumber = formatPhoneNumber(nursery.provider.whatsappNumber)
                          openWhatsAppChat(formattedNumber, 'nurseryvendor', nursery.fullName)
                        }}>
                          Chat
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <section className="mali-section">
          <div className="mali-section-header">
            <div>
              <p className="mali-eyebrow">PLANTS AND GARDEN ESSENTIALS</p>
              <h2>Garden Marketplace</h2>
            </div>
            <Link className="mali-see-all" to="/marketplace">Explore marketplace <span aria-hidden="true">→</span></Link>
          </div>

          {loading ? (
            <div className="mali-loading-row" role="status">Loading marketplace products…</div>
          ) : loadErrors.products ? (
            <p className="mali-error-card" role="alert">{loadErrors.products}</p>
          ) : filteredProducts.length === 0 ? (
            <div className="mali-empty-card">No products match your search right now.</div>
          ) : (
            <div className="mali-products-grid">
              {filteredProducts.map((product) => (
                <article key={product._id} className="mali-product-card">
                  <div className="mali-product-img-wrap">
                    <img src={product.images?.[0] || '/favicon.svg'} alt={product.name} />
                  </div>
                  <div className="mali-product-body">
                    <p className="mali-product-category">{product.category}</p>
                    <h3 className="mali-product-title">{product.name}</h3>
                    <p className="mali-product-vendor">{product.vendor?.fullName || 'Local nursery partner'}</p>
                    <div className="mali-price-row">
                      <strong>Rs. {Number(product.price).toLocaleString('en-PK')} PKR</strong>
                      <span>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span>
                    </div>
                    <button
                      type="button"
                      className="mali-cart-btn"
                      onClick={() => addToCart(product)}
                      disabled={product.stock < 1}
                    >
                      {product.stock > 0 ? 'Add to Cart' : 'Currently unavailable'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="mali-home-footer">
        <div className="mali-container">
          <Link className="mali-brand-logo" to="/">
            <span className="mali-logo-icon" aria-hidden="true">🌿</span>
            <span>Mali.pk</span>
          </Link>
          <span>Growing greener communities across Pakistan.</span>
        </div>
      </footer>

      {selectedGardener && (
        <HireMaliModal
          gardener={selectedGardener}
          onClose={() => setSelectedGardener(null)}
          onSuccess={() => setToast('Your booking request was sent. You can follow updates from your customer dashboard.')}
        />
      )}

      {cartOpen && (
        <GuestCheckoutModal
          cart={cartItems}
          paymentMethods={paymentMethods}
          paymentMethodsLoading={paymentMethodsLoading}
          paymentMethodsError={paymentMethodsError}
          onRemoveItem={removeCartItem}
          onClearCart={() => setCart([])}
          onClose={() => setCartOpen(false)}
        />
      )}

    </div>
  )
}

export default Home

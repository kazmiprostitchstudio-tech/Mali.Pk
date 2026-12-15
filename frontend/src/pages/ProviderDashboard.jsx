import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, jsonBody } from '../lib/api'
import { useAuth } from '../context/authContext'
import '../App.css'

function ProviderDashboard() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const isVendor = user?.role === 'nurseryvendor'
  const [bookings, setBookings] = useState([])
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [productForm, setProductForm] = useState({ name: '', description: '', category: '', price: '', stock: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    try {
      if (isVendor) {
        const [productResult, orderResult] = await Promise.all([api('/products/mine'), api('/orders')])
        setProducts(productResult.items)
        setOrders(orderResult.items)
      } else {
        const result = await api('/bookings')
        setBookings(result.items)
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [isVendor])

  useEffect(() => { loadData() }, [loadData])

  const updateBooking = async (booking, status) => {
    setError('')
    try {
      await api(`/bookings/${booking._id}`, { method: 'PATCH', body: jsonBody({ status }) })
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const updateOrder = async (order, status) => {
    setError('')
    try {
      await api(`/orders/${order._id}/status`, { method: 'PATCH', body: jsonBody({ status }) })
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const addProduct = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await api('/products', {
        method: 'POST',
        body: jsonBody({
          ...productForm,
          price: Number(productForm.price),
          stock: Number(productForm.stock)
        })
      })
      setProductForm({ name: '', description: '', category: '', price: '', stock: '' })
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const logout = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <main className="provider-dashboard-page">
      <header className="provider-dashboard-header">
        <div>
          <span className="section-tag">PROFESSIONAL PORTAL</span>
          <h1>Welcome, {user?.fullName}</h1>
          <p>{isVendor ? 'Manage your nursery products and orders.' : 'Review and manage your service requests.'}</p>
        </div>
        <div>
          <Link to="/">Website</Link>
          <button type="button" onClick={logout}>Sign out</button>
        </div>
      </header>

      {error && <p role="alert" className="marketplace-message error">{error}</p>}
      {loading && <p role="status">Loading your professional data…</p>}

      {isVendor ? (
        <>
          <section className="provider-dashboard-panel">
            <h2>Add a product</h2>
            <form className="provider-product-form" onSubmit={addProduct}>
              <label>Product name<input value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} required maxLength={160} /></label>
              <label>Category<input value={productForm.category} onChange={(event) => setProductForm({ ...productForm, category: event.target.value })} required maxLength={100} /></label>
              <label>Price (PKR)<input type="number" min="0" step="1" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} required /></label>
              <label>Stock<input type="number" min="0" step="1" value={productForm.stock} onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })} required /></label>
              <label className="provider-product-description">Description<textarea value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} required maxLength={5000} /></label>
              <button type="submit">Publish product</button>
            </form>
          </section>
          <section className="provider-dashboard-panel">
            <h2>Your products ({products.length})</h2>
            {products.map((product) => <article className="provider-dashboard-row" key={product._id}><div><strong>{product.name}</strong><p>{product.category} · Rs. {Number(product.price).toLocaleString('en-PK')} · {product.stock} in stock</p></div></article>)}
            {!loading && products.length === 0 && <p>You have not listed products yet.</p>}
          </section>
          <section className="provider-dashboard-panel">
            <h2>Customer orders ({orders.length})</h2>
            {orders.map((order) => {
              const vendorItems = order.items.filter((item) => String(item.vendor) === user.id || String(item.vendor?._id) === user.id)
              const nextStatus = { pending: 'confirmed', confirmed: 'processing', processing: 'shipped', shipped: 'delivered' }[order.status]
              const customerName = order.customer?.fullName || order.guestInfo?.fullName || 'Customer'
              return (
                <article className="provider-dashboard-row" key={order._id}>
                  <div>
                    <strong>Order {order._id.slice(-8)}</strong>
                    <p>{vendorItems.map((item) => `${item.name} × ${item.quantity}`).join(', ')} · {customerName}</p>
                    {order.customer?._id ? (
                      <Link to={`/messages/${order.customer._id}`}>Message customer</Link>
                    ) : order.guestInfo ? (
                      <small>{order.guestInfo.phone} · {order.guestInfo.address}, {order.guestInfo.city}</small>
                    ) : null}
                    <small>{order.status}</small>
                  </div>
                  {nextStatus && <button type="button" onClick={() => updateOrder(order, nextStatus)}>Mark {nextStatus}</button>}
                </article>
              )
            })}
            {!loading && orders.length === 0 && <p>No customer orders yet.</p>}
          </section>
        </>
      ) : (
        <section className="provider-dashboard-panel">
          <h2>Service requests ({bookings.length})</h2>
          {bookings.map((booking) => (
            <article className="provider-dashboard-row" key={booking._id}>
              <div>
                <strong>{booking.service}</strong>
                <p>{booking.customer?.fullName} · {booking.customer?.phone || booking.customer?.email}</p>
                <small>{new Date(booking.scheduledAt).toLocaleString()} · {booking.status}</small>
                {booking.issue && <p>{booking.issue}</p>}
                {booking.diagnosis && <p>Diagnosis: {booking.diagnosis}</p>}
              </div>
              {booking.status === 'pending' && <button type="button" onClick={() => updateBooking(booking, 'confirmed')}>Confirm</button>}
              {['pending', 'confirmed', 'in-progress'].includes(booking.status) && <button type="button" onClick={() => updateBooking(booking, 'completed')}>Mark completed</button>}
            </article>
          ))}
          {!loading && bookings.length === 0 && <p>No service requests assigned yet.</p>}
        </section>
      )}
    </main>
  )
}

export default ProviderDashboard

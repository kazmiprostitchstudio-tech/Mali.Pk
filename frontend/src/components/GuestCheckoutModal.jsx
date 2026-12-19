import { useEffect, useState } from 'react'
import { api, jsonBody } from '../lib/api'
import './HireMaliModal.css'
import './GuestCheckoutModal.css'

const PK_CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Gujranwala', 'Pattoki', 'Peshawar', 'Sialkot']
const GUEST_PAYMENT_METHODS = ['cash-on-delivery', 'jazzcash', 'easypaisa']
const FREE_DELIVERY_THRESHOLD = 2000
const STANDARD_DELIVERY_FEE = 200

function isManualPayment(methodId) {
  return methodId === 'jazzcash' || methodId === 'easypaisa'
}

export default function GuestCheckoutModal({
  cart,
  paymentMethods = [],
  paymentMethodsLoading,
  paymentMethodsError = '',
  onRemoveItem,
  onClearCart,
  onClose
}) {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash-on-delivery')

  // Clear transaction reference when payment method changes
  useEffect(() => {
    if (isManualPayment(paymentMethod)) {
      // keep transactionRef as is for manual payment methods
    } else {
      setTransactionRef('')
    }
  }, [paymentMethod])
  const [transactionRef, setTransactionRef] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [orderResult, setOrderResult] = useState(null)
  const [error, setError] = useState('')

  const availableMethods = paymentMethods.filter((method) =>
    GUEST_PAYMENT_METHODS.includes(method.id) && method.enabled !== false
  )
  const selectedMethod = availableMethods.find((method) => method.id === paymentMethod) || availableMethods[0]
  const items = cart.map((item) => ({
    ...item,
    quantity: Number(item.qty || item.quantity || 1)
  }))
  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0)
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : STANDARD_DELIVERY_FEE
  const total = subtotal + deliveryFee

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.classList.add('mali-modal-open')
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.classList.remove('mali-modal-open')
    }
  }, [onClose, submitting])

  const handlePlaceOrder = async (event) => {
    event.preventDefault()
    if (!items.length) {
      setError('Your cart is empty.')
      return
    }
    if (!selectedMethod) {
      setError('Payment methods are unavailable. Please try again shortly.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const result = await api('/orders/guest', {
        method: 'POST',
        body: jsonBody({
          items: items.map((item) => ({ productId: item._id, quantity: item.quantity })),
          guestInfo: { fullName, phone, city, address },
          paymentMethod: selectedMethod.id,
          paymentReference: isManualPayment(selectedMethod.id) ? transactionRef.trim() : undefined
        })
      })
      setOrderResult(result)
      if (onClearCart) onClearCart()
    } catch (requestError) {
      setError(requestError.message || 'Order failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="mali-modal-backdrop"
      onClick={() => { if (!submitting) onClose() }}
    >
      <section
        className="mali-modal-card checkout-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guest-checkout-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mali-modal-header">
          <div>
            <h2 id="guest-checkout-title">Guest Checkout</h2>
            <p className="mali-muted-subtitle">No account or login required</p>
          </div>
          <button type="button" className="mali-close-btn" onClick={onClose} disabled={submitting} aria-label="Close">
            <span aria-hidden="true">×</span>
          </button>
        </div>

        {orderResult ? (
          <div className="mali-order-success" role="status">
            <h3>Order placed</h3>
            <p>Thank you, <strong>{fullName}</strong>. Your order is being sent to the nursery partner.</p>
            <p>Order <strong>#{String(orderResult.order._id).slice(-8).toUpperCase()}</strong> · PKR {Number(orderResult.order.total).toLocaleString('en-PK')}</p>
            {isManualPayment(orderResult.payment.method) && (
              <p>Your payment reference was submitted for review. Payment status: {orderResult.payment.status}.</p>
            )}
            {orderResult.payment.instructions && (
              <div className="mali-wallet-instructions">
                <strong>{selectedMethod?.label || 'Payment instructions'}</strong>
                {orderResult.payment.instructions.accountName && <span>Account title: {orderResult.payment.instructions.accountName}</span>}
                {orderResult.payment.instructions.accountNumber && <span>Account / wallet number: {orderResult.payment.instructions.accountNumber}</span>}
              </div>
            )}
            <button type="button" className="mali-primary-btn" onClick={onClose}>Continue shopping</button>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="mali-checkout-grid">
            <div className="mali-cart-panel">
              <h3>Shopping cart ({items.length})</h3>
              {items.length === 0 ? (
                <p className="mali-empty-msg">No items in cart yet.</p>
              ) : (
                <div className="mali-cart-list">
                  {items.map((item) => (
                    <div key={item._id} className="mali-cart-row">
                      <img src={item.image || item.images?.[0] || '/favicon.svg'} alt={item.name} />
                      <div className="mali-cart-info">
                        <strong>{item.name} (×{item.quantity})</strong>
                        <span>PKR {(Number(item.price || 0) * item.quantity).toLocaleString('en-PK')}</span>
                      </div>
                      <button
                        type="button"
                        className="mali-trash-btn"
                        onClick={() => onRemoveItem(item._id)}
                        disabled={submitting}
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mali-summary-box">
                <h4>Order summary</h4>
                <div className="mali-summary-line">
                  <span>Subtotal</span><span>PKR {subtotal.toLocaleString('en-PK')}</span>
                </div>
                <div className="mali-summary-line">
                  <span>Delivery fee</span><span>{deliveryFee ? `PKR ${deliveryFee.toLocaleString('en-PK')}` : 'FREE'}</span>
                </div>
                <div className="mali-summary-line total">
                  <span>Total</span><span>PKR {total.toLocaleString('en-PK')}</span>
                </div>
                <small>Final total is calculated from current product prices and stock when you place the order.</small>
                <button
                  type="submit"
                  className="mali-primary-btn full-width"
                  disabled={submitting || !items.length || paymentMethodsLoading || !availableMethods.length}
                >
                  {submitting ? 'Placing order…' : 'Place order'}
                </button>
              </div>
            </div>

            <div className="mali-form-panel">
              <h3>Delivery details</h3>
              <label htmlFor="guest-full-name">Full name</label>
              <input
                id="guest-full-name"
                className="mali-input"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
                minLength={2}
                maxLength={120}
                autoComplete="name"
                placeholder="Enter your full name"
              />

              <label htmlFor="guest-phone">Phone number</label>
              <input
                id="guest-phone"
                className="mali-input"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                required
                minLength={7}
                maxLength={30}
                autoComplete="tel"
                placeholder="03XX-XXXXXXX"
              />

              <label htmlFor="guest-city">City</label>
              <input id="guest-city" list="guest-city-options" className="mali-input" value={city} onChange={(event) => setCity(event.target.value)} required minLength={2} maxLength={80} autoComplete="address-level2" placeholder="Enter or select your city" />
              <datalist id="guest-city-options">{PK_CITIES.map((option) => <option key={option} value={option} />)}</datalist>

              <label htmlFor="guest-address">Full address</label>
              <input
                id="guest-address"
                className="mali-input"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                required
                minLength={4}
                maxLength={950}
                autoComplete="street-address"
                placeholder="House number, street, sector or area"
              />

              <fieldset className="mali-payment-methods">
                <legend>Payment method</legend>
                {paymentMethodsLoading ? (
                  <p role="status">Loading available payment methods…</p>
                ) : availableMethods.length ? availableMethods.map((method) => (
                  <label className="mali-pay-option" key={method.id}>
                    <input
                      type="radio"
                      name="guest-payment-method"
                      value={method.id}
                      checked={selectedMethod?.id === method.id}
                      onChange={() => { setPaymentMethod(method.id); setTransactionRef('') }}
                    />
                    <span>{method.label}</span>
                  </label>
                )) : <p className="mali-error-text" role="alert">
                  {paymentMethodsError || 'No guest payment methods are currently available.'}
                </p>}
              </fieldset>

              {selectedMethod && isManualPayment(selectedMethod.id) && (
                <>
                  {selectedMethod.instructions && (
                    <div className="mali-wallet-instructions">
                      <strong>{selectedMethod.label} instructions</strong>
                      {selectedMethod.instructions.accountName && <span>Account title: {selectedMethod.instructions.accountName}</span>}
                      {selectedMethod.instructions.accountNumber && <span>Account / wallet number: {selectedMethod.instructions.accountNumber}</span>}
                    </div>
                  )}
                  <label htmlFor="guest-transaction-reference">Wallet transaction reference</label>
                  <input
                    id="guest-transaction-reference"
                    className="mali-input"
                    value={transactionRef}
                    onChange={(event) => setTransactionRef(event.target.value)}
                    required
                    minLength={4}
                    maxLength={120}
                    placeholder="Enter the JazzCash / Easypaisa transaction ID"
                  />
                  <small className="mali-payment-note">Your order will be held for admin verification of this reference.</small>
                </>
              )}

              {error && <p className="mali-error-text" role="alert">{error}</p>}
            </div>
          </form>
        )}
      </section>
    </div>
  )
}

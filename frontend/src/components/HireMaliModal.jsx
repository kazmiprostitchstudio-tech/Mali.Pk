import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, jsonBody } from '../lib/api'
import { useAuth } from '../context/authContext'
import './HireMaliModal.css'

const PACKAGES = [
  { id: 'hourly', title: 'Hourly', subtitle: 'Quick help', rateKey: 'hourlyRate', suffix: '/hr' },
  { id: 'daily', title: 'Daily', subtitle: 'Deep work', rateKey: 'dailyRate', suffix: '/day' },
  { id: 'monthly', title: 'Monthly', subtitle: 'Care package', rateKey: 'monthlyRate', suffix: '/month' },
]

function getRate(gardener, rateKey) {
  const rate = Number(gardener[rateKey] ?? gardener.provider?.[rateKey])
  return Number.isFinite(rate) && rate > 0 ? rate : null
}

function getMinimumDateTime() {
  return new Date(Date.now() - new Date().getTimezoneOffset() * 60000 + 60000)
    .toISOString()
    .slice(0, 16)
}

export default function HireMaliModal({ gardener, onClose, onSuccess }) {
  const [selectedPkg, setSelectedPkg] = useState('monthly')

  // Auto-select first package with rate > 0 when gardener changes
  useEffect(() => {
    if (!gardener) return
    for (const pkg of PACKAGES) {
      if (getRate(gardener, pkg.rateKey) > 0) {
        setSelectedPkg(pkg.id)
        break
      }
    }
  }, [gardener])
  const [scheduledDate, setScheduledDate] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { user } = useAuth()

  useEffect(() => {
    if (!gardener) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !loading) onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.classList.add('mali-modal-open')
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.classList.remove('mali-modal-open')
    }
  }, [gardener, loading, onClose])

  if (!gardener) return null

  const activePkg = PACKAGES.find((pkg) => pkg.id === selectedPkg) || PACKAGES[0]
  const rate = getRate(gardener, activePkg.rateKey)
  const gardenerName = gardener.fullName || gardener.name || 'Gardener'
  const city = gardener.provider?.city || gardener.city

  const handleConfirmBooking = async (event) => {
    event.preventDefault()
    setError('')

    if (!user) {
      navigate('/login', { state: { from: '/find-a-gardener' } })
      return
    }
    if (user.role !== 'customer') {
      setError('Only customer accounts can book a gardener.')
      return
    }
    if (!scheduledDate || new Date(scheduledDate) <= new Date()) {
      setError('Please select a future date and time for the visit.')
      return
    }

    setLoading(true)
    try {
      const result = await api('/bookings', {
        method: 'POST',
        body: jsonBody({
          providerId: gardener._id,
          serviceType: 'gardener',
          packageType: activePkg.id,
          service: `${activePkg.title} gardening service`,
          scheduledAt: new Date(scheduledDate).toISOString(),
          details: notes,
        })
      })
      if (onSuccess) onSuccess(result.booking)
      onClose()
    } catch (requestError) {
      setError(requestError.message || 'Unable to submit your booking request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="mali-modal-backdrop"
      onClick={() => { if (!loading) onClose() }}
    >
      <section
        className="mali-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mali-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mali-modal-header">
          <div className="mali-modal-title-group">
            <h2 id="mali-modal-title">Hire Verified Mali</h2>
            <span className="mali-verified-pill">Verified professional</span>
          </div>
          <button type="button" className="mali-close-btn" onClick={onClose} disabled={loading} aria-label="Close">
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <p className="mali-selected-gardener">
          Booking: <strong>{gardenerName}</strong>{city ? ` · ${city}` : ''}
        </p>

        <form onSubmit={handleConfirmBooking}>
          <fieldset className="mali-package-fieldset">
            <legend className="mali-section-label">Choose a service package</legend>
            <div className="mali-pkg-grid">
              {PACKAGES.map((pkg) => {
                const packageRate = getRate(gardener, pkg.rateKey)
                const isSelected = selectedPkg === pkg.id
                return (
                  <label key={pkg.id} className={`mali-pkg-card${isSelected ? ' selected' : ''}`}>
                    <input
                      type="radio"
                      name="package"
                      value={pkg.id}
                      checked={isSelected}
                      onChange={() => setSelectedPkg(pkg.id)}
                    />
                    <span className="mali-pkg-top">
                      <span>
                        <span className="mali-pkg-title">{pkg.title}</span>
                        <span className="mali-pkg-sub">{pkg.subtitle}</span>
                      </span>
                      <span className={`mali-radio-dot${isSelected ? ' active' : ''}`} aria-hidden="true" />
                    </span>
                    <span className="mali-pkg-price">
                      {packageRate === null
                        ? 'Pricing on request'
                        : `PKR ${packageRate.toLocaleString()}${pkg.suffix}`}
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="mali-booking-split">
            <div className="mali-features-col">
              <h3 className="mali-section-label">Booking details</h3>
              <ul className="mali-checklist">
                <li>Discuss tools and materials with your gardener</li>
                <li>Request service from an approved professional</li>
                <li>Receive booking updates in your account</li>
              </ul>
              <div className="mali-guarantee-box">
                <span className="mali-shield-icon" aria-hidden="true">✓</span>
                <div>
                  <strong>Clear booking terms</strong>
                  <p>Your request is sent to the gardener. Pricing and payment are arranged separately.</p>
                </div>
              </div>
            </div>

            <div className="mali-form-col">
              <label className="mali-section-label" htmlFor="mali-scheduled-date">Preferred date and time</label>
              <input
                id="mali-scheduled-date"
                type="datetime-local"
                className="mali-input"
                value={scheduledDate}
                min={getMinimumDateTime()}
                onChange={(event) => setScheduledDate(event.target.value)}
                required
              />
              <label className="mali-section-label" htmlFor="mali-booking-notes">Special tasks or instructions</label>
              <textarea
                id="mali-booking-notes"
                className="mali-textarea"
                rows={3}
                maxLength={3000}
                placeholder="For example: lawn mowing, rose pruning, or soil preparation"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />

              <div className="mali-escrow-box">
                <div className="mali-escrow-title">Booking summary</div>
                <div className="mali-escrow-amount">
                  {rate === null ? 'Rate: to be confirmed' : `Rate: PKR ${rate.toLocaleString()}${activePkg.suffix}`}
                </div>
                <small>No payment is collected through this booking request.</small>
              </div>

              {error && <p className="mali-error-text" role="alert">{error}</p>}

              <button type="submit" className="mali-primary-btn full-width" disabled={loading}>
                {loading ? 'Submitting…' : 'Send Booking Request'}
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  )
}

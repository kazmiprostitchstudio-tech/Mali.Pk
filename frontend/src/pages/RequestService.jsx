import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api, jsonBody } from '../lib/api'
import { useAuth } from '../context/authContext'
import '../App.css'

const MIN_REQUEST_DATE_TIME = new Date(Date.now() + 60000 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)

function RequestService() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const serviceType = searchParams.get('type') === 'consultation' ? 'consultation' : 'gardener'
  const requestedProvider = searchParams.get('providerId') || ''
  const [providers, setProviders] = useState([])
  const [providerId, setProviderId] = useState(requestedProvider)
  const [service, setService] = useState('')
  const [plant, setPlant] = useState('')
  const [issue, setIssue] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [details, setDetails] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api(`/services/providers?type=${serviceType}`)
      .then((result) => {
        if (!active) return
        setProviders(result.items)
        if (!requestedProvider && result.items[0]) setProviderId(result.items[0]._id)
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [requestedProvider, serviceType])

  const submitRequest = async (event) => {
    event.preventDefault()
    if (!user) {
      navigate('/login', { state: { from: '/request-service' } })
      return
    }
    if (user.role !== 'customer') {
      setError('Only customer accounts can request a service.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await api('/bookings', {
        method: 'POST',
        body: jsonBody({
          providerId: providerId || undefined,
          serviceType,
          service,
          plant,
          issue,
          details,
          scheduledAt: new Date(scheduledAt).toISOString()
        })
      })
      navigate('/customer-dashboard', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="service-request-page">
      <header className="marketplace-heading">
        <span className="section-tag">{serviceType === 'consultation' ? 'PLANT DOCTOR CONSULTATION' : 'GARDENER BOOKING'}</span>
        <h1>Request professional help</h1>
        <p>Choose an approved professional and submit your service request.</p>
      </header>
      {error && <p role="alert" className="marketplace-message error">{error}</p>}
      {loading ? <p role="status">Loading professionals…</p> : providers.length === 0 ? (
        <p>No approved professionals are available yet. <Link to="/provider-application">Apply to join</Link></p>
      ) : (
        <form className="service-request-form" onSubmit={submitRequest}>
          <label htmlFor="request-provider">Professional</label>
          <select id="request-provider" value={providerId} onChange={(event) => setProviderId(event.target.value)} required>
            {providers.map((provider) => <option key={provider._id} value={provider._id}>{provider.fullName}</option>)}
          </select>

          <label htmlFor="request-service">Service requested</label>
          <input id="request-service" value={service} onChange={(event) => setService(event.target.value)} required maxLength={160} placeholder={serviceType === 'consultation' ? 'Plant health consultation' : 'Garden maintenance'} />

          {serviceType === 'consultation' && (
            <>
              <label htmlFor="request-plant">Plant</label>
              <input id="request-plant" value={plant} onChange={(event) => setPlant(event.target.value)} maxLength={160} />
              <label htmlFor="request-issue">Symptoms or issue</label>
              <textarea id="request-issue" value={issue} onChange={(event) => setIssue(event.target.value)} required maxLength={3000} />
            </>
          )}

          <label htmlFor="request-date">Preferred date and time</label>
          <input id="request-date" type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} min={MIN_REQUEST_DATE_TIME} required />
          <label htmlFor="request-details">Additional details</label>
          <textarea id="request-details" value={details} onChange={(event) => setDetails(event.target.value)} maxLength={3000} />
          <button type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Send request'}</button>
        </form>
      )}
    </main>
  )
}

export default RequestService


import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  FiFeather,
  FiClock,
  FiCheckCircle,
  FiFileText,
  FiArrowLeft,
  FiAlertCircle
} from 'react-icons/fi'
import '../App.css'
import { api } from '../lib/api'

function ApplicationStatus() {
  const location = useLocation()
  const [application, setApplication] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const reference = location.state?.reference || sessionStorage.getItem('malli.applicationReference')

  useEffect(() => {
    let active = true
    async function loadStatus() {
      if (!reference) {
        setError('No application reference was found. Submit an application to track its status.')
        setLoading(false)
        return
      }
      try {
        const result = await api(`/services/applications/${encodeURIComponent(reference)}`, {}, false)
        if (active) setApplication(result.application)
      } catch (requestError) {
        if (active) setError(requestError.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadStatus()
    return () => { active = false }
  }, [reference])

  const statusDetails = {
    pending: {
      title: 'Application Under Review',
      description: 'Your application has been received. Our administration team is reviewing your details.',
      icon: <FiClock />,
      className: 'pending'
    },
    approved: {
      title: 'Application Approved!',
      description: 'Congratulations! Your provider application has been approved.',
      icon: <FiCheckCircle />,
      className: 'approved'
    },
    rejected: {
      title: 'Application Not Approved',
      description: 'Unfortunately, your application was not approved. Please contact our support team for more information.',
      icon: <FiAlertCircle />,
      className: 'rejected'
    }
  }

  const currentStatus = application ? statusDetails[application.status] : null
  const providerType = {
    plantdoctor: 'Plant Doctor',
    gardener: 'Gardener',
    nurseryvendor: 'Nursery Vendor'
  }

  return (
    <div className="application-status-page">
      <header className="provider-header">
        <Link to="/" className="provider-logo">
          <FiFeather /> Mali<span>.pk</span>
        </Link>
        <Link to="/login" className="provider-login">
          Sign in
        </Link>
      </header>

      <main className="application-status-container">
        <div className="application-status-card">
          {loading && <p role="status">Loading application status…</p>}
          {error && <p role="alert">{error}</p>}
          {application && currentStatus && (
            <>
              <div className={`application-status-icon ${currentStatus.className}`}>
                {currentStatus.icon}
              </div>

              <span className="application-status-eyebrow">
                PROVIDER APPLICATION STATUS
              </span>

              <h1>{currentStatus.title}</h1>
              <p>{currentStatus.description}</p>

              <div className="application-status-details">
                <div>
                  <span>Application ID</span>
                  <strong>{application.reference}</strong>
                </div>

                <div>
                  <span>Provider Type</span>
                  <strong>{providerType[application.providerType] || application.providerType}</strong>
                </div>

                <div>
                  <span>Submitted Date</span>
                  <strong>{new Date(application.createdAt).toLocaleDateString()}</strong>
                </div>

                <div>
                  <span>Current Status</span>
                  <strong className={`application-status-label ${currentStatus.className}`}>
                    {application.status}
                  </strong>
                </div>
              </div>

              {application.reviewerNote && <p>{application.reviewerNote}</p>}

              <div className="application-status-note">
                <FiFileText />
                <span>
                  Your dashboard access will be available after your application is approved.
                </span>
              </div>
            </>
          )}

          <Link to="/" className="application-status-back">
            <FiArrowLeft /> Back to Home
          </Link>
        </div>
      </main>
    </div>
  )
}

export default ApplicationStatus

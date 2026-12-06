
import { Link } from 'react-router-dom'
import {
  FiFeather,
  FiClock,
  FiCheckCircle,
  FiFileText,
  FiArrowLeft,
  FiAlertCircle
} from 'react-icons/fi'
import '../App.css'

function ApplicationStatus() {
  // Demo status: Pending, Approved ya Rejected
  const applicationStatus = 'Pending'

  const statusDetails = {
    Pending: {
      title: 'Application Under Review',
      description: 'Your application has been received. Our administration team is reviewing your details.',
      icon: <FiClock />,
      className: 'pending'
    },
    Approved: {
      title: 'Application Approved!',
      description: 'Congratulations! Your provider application has been approved.',
      icon: <FiCheckCircle />,
      className: 'approved'
    },
    Rejected: {
      title: 'Application Not Approved',
      description: 'Unfortunately, your application was not approved. Please contact our support team for more information.',
      icon: <FiAlertCircle />,
      className: 'rejected'
    }
  }

  const currentStatus = statusDetails[applicationStatus]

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
              <strong>MALI-DEMO-001</strong>
            </div>

            <div>
              <span>Provider Type</span>
              <strong>Plant Doctor</strong>
            </div>

            <div>
              <span>Submitted Date</span>
              <strong>Demo Application</strong>
            </div>

            <div>
              <span>Current Status</span>
              <strong className={`application-status-label ${currentStatus.className}`}>
                {applicationStatus}
              </strong>
            </div>
          </div>

          <div className="application-status-note">
            <FiFileText />
            <span>
              Your dashboard access will be available after your application is approved.
            </span>
          </div>

          <Link to="/" className="application-status-back">
            <FiArrowLeft /> Back to Home
          </Link>
        </div>
      </main>
    </div>
  )
}

export default ApplicationStatus

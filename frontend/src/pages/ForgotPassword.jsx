
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FiMail,
  FiArrowLeft,
  FiArrowRight,
  FiFeather,
  FiCheckCircle
} from 'react-icons/fi'
import '../App.css'
import { api, jsonBody } from '../lib/api'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      const result = await api('/auth/forgot-password', {
        method: 'POST',
        body: jsonBody({ email })
      }, false)
      setSubmitted(true)
      setMessage(result.message)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page forgot-page">
      <div className="auth-left">
        <Link to="/" className="auth-logo">
          <FiFeather />
          <span>Mali<span>.pk</span></span>
        </Link>

        <div className="auth-welcome">
          <span className="auth-eyebrow">WE ARE HERE TO HELP</span>
          <h1>A fresh start for your <span>green journey.</span></h1>
          <p>
            Don't worry! It happens. Follow the password recovery process
            to get back to your Mali.pk account.
          </p>

          <div className="auth-benefit">
            <FiCheckCircle />
            <span>Simple account recovery process</span>
          </div>
          <div className="auth-benefit">
            <FiCheckCircle />
            <span>Keep your gardening journey on track</span>
          </div>
        </div>

        <p className="auth-left-footer">Growing greener, together.</p>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrapper forgot-form-wrapper">
          <Link to="/" className="auth-mobile-logo">
            <FiFeather /> Mali<span>.pk</span>
          </Link>

          <Link to="/login" className="forgot-back-link">
            <FiArrowLeft /> Back to Login
          </Link>

          <div className="forgot-icon">
            <FiMail />
          </div>

          <div className="auth-heading">
            <span className="auth-eyebrow">ACCOUNT RECOVERY</span>
            <h2>Forgot password?</h2>
            <p>
              Enter the email address associated with your account.
              We'll help you get back in.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="forgot-email">Email Address</label>

            <div className="auth-input-wrap">
              <FiMail />
              <input
                id="forgot-email"
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setMessage('')
                  setSubmitted(false)
                }}
                required
              />
            </div>

            {message && (
              <p className={submitted ? 'forgot-success' : 'auth-message'}>
                {message}
              </p>
            )}

            <button type="submit" className="auth-submit">
              {submitting ? 'Sending…' : 'Send Reset Link'} <FiArrowRight />
            </button>
          </form>

          <p className="auth-signup-text">
            Remember your password? <Link to="/login">Sign in</Link>
          </p>

          <p className="auth-security-note">
            Your account security matters to us.
          </p>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword

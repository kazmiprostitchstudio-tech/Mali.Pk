import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FiArrowRight, FiFeather, FiLock } from 'react-icons/fi'
import { api, jsonBody } from '../lib/api'
import '../App.css'

function ResetPassword() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const token = searchParams.get('token')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      await api('/auth/reset-password', {
        method: 'POST',
        body: jsonBody({ token, password })
      }, false)
      navigate('/login', { replace: true, state: { message: 'Password updated. Please sign in.' } })
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page forgot-page">
      <section className="auth-right">
        <div className="auth-form-wrapper forgot-form-wrapper">
          <Link to="/" className="auth-mobile-logo"><FiFeather /> Mali<span>.pk</span></Link>
          <div className="auth-heading">
            <span className="auth-eyebrow">ACCOUNT RECOVERY</span>
            <h2>Choose a new password</h2>
            <p>Use at least 8 characters for your new password.</p>
          </div>
          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="reset-password">New password</label>
            <div className="auth-input-wrap">
              <FiLock />
              <input
                id="reset-password"
                type="password"
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            {!token && <p role="alert" className="auth-message">This reset link is incomplete. Request a new one.</p>}
            {message && <p role="alert" className="auth-message">{message}</p>}
            <button type="submit" className="auth-submit" disabled={!token || submitting}>
              {submitting ? 'Updating…' : 'Update Password'} <FiArrowRight />
            </button>
          </form>
          <p className="auth-signup-text"><Link to="/login">Back to sign in</Link></p>
        </div>
      </section>
    </main>
  )
}

export default ResetPassword

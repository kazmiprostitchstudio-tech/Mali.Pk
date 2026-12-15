
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiFeather,
  FiCheckCircle
} from 'react-icons/fi'
import '../App.css'
import { useAuth } from '../context/authContext'

function Login() {
  const navigate = useNavigate()
  const { signIn, signOut } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const roleToDestination = {
    customer: '/customer-dashboard',
    plantdoctor: '/plant-doctor-dashboard',
    gardener: '/provider-dashboard',
    nurseryvendor: '/provider-dashboard',
    admin: '/'
  };

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setSubmitting(true)
    try {
      const user = await signIn({ email, password, rememberMe })

      // Handle pending provider applications
      if (user.role !== 'customer' && user.role !== 'admin') {
        if (!user.provider || user.provider.applicationStatus !== 'approved') {
          // Route to application status with clear feedback
          const ref = user.provider?.application?.reference || null;
          navigate(`/application-status${ref ? `?reference=${ref}` : ''}`, { replace: true });
          return;
        }
      }

      const destination = roleToDestination[user.role] || '/login';
      if (!destination) {
        await signOut()
        setMessage(`This account belongs to an unknown role: ${user.role}. Please contact support.`)
        return
      }
      navigate(destination, { replace: true })
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <Link to="/" className="auth-logo">
          <FiFeather />
          <span>Mali<span>.pk</span></span>
        </Link>

        <div className="auth-welcome">
          <span className="auth-eyebrow">GROW WITH MALI.PK</span>
          <h1>Welcome back to your <span>green world.</span></h1>
          <p>
            Sign in to connect with plant experts, discover gardening
            services and continue growing something beautiful.
          </p>

          <div className="auth-benefit">
            <FiCheckCircle />
            <span>Connect with trusted gardening professionals</span>
          </div>
          <div className="auth-benefit">
            <FiCheckCircle />
            <span>Manage your consultations and activities</span>
          </div>
          <div className="auth-benefit">
            <FiCheckCircle />
            <span>Make every plant thrive with expert guidance</span>
          </div>
        </div>

        <p className="auth-left-footer">Growing greener, together.</p>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrapper">
          <Link to="/" className="auth-mobile-logo">
            <FiFeather /> Mali<span>.pk</span>
          </Link>

          <div className="auth-heading">
            <span className="auth-eyebrow">YOUR ACCOUNT</span>
            <h2>Sign in</h2>
            <p>Welcome back! Please enter your details.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <label>Select your account type</label>
            <div className="auth-role-options">
              {['Customer', 'Plant Doctor', 'Gardener', 'Nursery Vendor'].map((item) => (
                <button
                  type="button"
                  key={item}
                  className="auth-role"
                  onClick={() => {/* Select role for display, actual role determined by account */}}
                >
                  {item}
                </button>
              ))}
            </div>

            <label htmlFor="login-email">Email Address</label>
            <div className="auth-input-wrap">
              <FiMail />
              <input
                id="login-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-password-label">
              <label htmlFor="login-password">Password</label>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            <div className="auth-input-wrap">
              <FiLock />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="auth-eye"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            <label className="auth-remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>

            {message && <p className="auth-message">{message}</p>}

            <button type="submit" className="auth-submit">
              {submitting ? 'Signing in…' : 'Sign In'} <FiArrowRight />
            </button>
          </form>

          <p className="auth-signup-text">
            Don't have an account? <Link to="/signup">Create account</Link>
          </p>

          <p className="auth-admin-link">
            Administrator? <a href="https://control.mali.pk/login">Go to Admin Login</a>
          </p>

          <p className="auth-security-note">
            Secure access to your Mali.pk account
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login

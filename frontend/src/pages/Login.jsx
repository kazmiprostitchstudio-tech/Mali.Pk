
import { useState } from 'react'
import { Link } from 'react-router-dom'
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

function Login() {
  const [role, setRole] = useState('Customer')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!email || !password) {
      setMessage('Please enter your email and password.')
      return
    }

    setMessage('Demo login submitted. Backend authentication will be connected later.')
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
                  className={role === item ? 'auth-role active' : 'auth-role'}
                  onClick={() => setRole(item)}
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
              Sign In <FiArrowRight />
            </button>
          </form>

          <p className="auth-signup-text">
            Don't have an account? <Link to="/signup">Create account</Link>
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

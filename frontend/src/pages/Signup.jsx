
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiFeather,
  FiCheckCircle
} from 'react-icons/fi'
import '../App.css'
import { useAuth } from '../context/authContext'

function Signup() {
  const navigate = useNavigate()
  const { signUp } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const [selectedRole, setSelectedRole] = useState('customer')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (formData.password.length < 8) {
      setMessage('Password must be at least 8 characters long.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    if (!agreeTerms) {
      setMessage('Please accept the Terms and Conditions.')
      return
    }

    setSubmitting(true)
    try {
      await signUp({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: selectedRole
      })
      // Route based on selected role
      const roleMap = {
  // Add WhatsApp redirect for providers if available
  gardener: '/provider-dashboard?tab=whatsapp',
  plantdoctor: '/plant-doctor-dashboard?tab=whatsapp',
  nurseryvendor: '/provider-dashboard?tab=whatsapp',

  // Add WhatsApp redirect for providers if available
  gardener: '/provider-dashboard?tab=whatsapp',
  plantdoctor: '/plant-doctor-dashboard?tab=whatsapp',
  nurseryvendor: '/provider-dashboard?tab=whatsapp',

        customer: '/customer-dashboard',
        gardener: '/provider-dashboard',
        plantdoctor: '/plant-doctor-dashboard',
        nurseryvendor: '/provider-dashboard',
        admin: '/'
      }
      navigate(roleMap[selectedRole] || '/customer-dashboard', { replace: true })
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page signup-page">
      <div className="auth-left">
        <Link to="/" className="auth-logo">
          <FiFeather />
          <span>Mali<span>.pk</span></span>
        </Link>

        <div className="auth-welcome">
          <span className="auth-eyebrow">START YOUR GREEN JOURNEY</span>
          <h1>Let's grow something <span>beautiful together.</span></h1>
          <p>
            Create your Mali.pk customer account and discover a smarter
            way to care for your plants, gardens and green spaces.
          </p>

          <div className="auth-benefit">
            <FiCheckCircle />
            <span>Get expert plant care guidance</span>
          </div>
          <div className="auth-benefit">
            <FiCheckCircle />
            <span>Connect with professional gardeners</span>
          </div>
          <div className="auth-benefit">
            <FiCheckCircle />
            <span>Manage your orders and consultations</span>
          </div>
        </div>

        <p className="auth-left-footer">Growing greener, together.</p>
      </div>

      <div className="auth-right signup-right">
        <div className="auth-form-wrapper signup-form-wrapper">
          <Link to="/" className="auth-mobile-logo">
            <FiFeather /> Mali<span>.pk</span>
          </Link>

          <div className="auth-heading">
            <span className="auth-eyebrow">CUSTOMER REGISTRATION</span>
            <h2>Create account</h2>
            <p>Fill in your details to get started with Mali.pk.</p>
          </div>

          <div className="auth-role-selection" style={{ marginBottom: '20px', textAlign: 'left' }}>
            <span style={{ marginRight: '10px', fontWeight: '500' }}>Role:</span>
            <div style={{ display: 'inline-flex', gap: '10px' }}>
              {['customer', 'gardener', 'plantdoctor', 'nurseryvendor'].map((r) => (
                <button
                  key={r}
                  type="button"
                  style={{
                    padding: '6px 12px',
                    border: `1px solid ${selectedRole === r ? '#2563eb' : '#ddd'}`,
                    borderRadius: '4px',
                    background: selectedRole === r ? '#2563eb' : 'white',
                    color: selectedRole === r ? 'white' : '#333',
                    fontSize: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onClick={() => setSelectedRole(r)}
                >
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="signup-name">Full Name</label>
            <div className="auth-input-wrap">
              <FiUser />
              <input
                id="signup-name"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <label htmlFor="signup-email">Email Address</label>
            <div className="auth-input-wrap">
              <FiMail />
              <input
                id="signup-email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <label htmlFor="signup-phone">Phone Number</label>
            <div className="auth-input-wrap">
              <FiPhone />
              <input
                id="signup-phone"
                name="phone"
                type="tel"
                placeholder="e.g. 03XXXXXXXXX"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <label htmlFor="signup-password">Password</label>
            <div className="auth-input-wrap">
              <FiLock />
              <input
                id="signup-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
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

            <label htmlFor="signup-confirm-password">Confirm Password</label>
            <div className="auth-input-wrap">
              <FiLock />
              <input
                id="signup-confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Enter your password again"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="auth-eye"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            <label className="auth-remember signup-terms">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
              />
              <span>
                I agree to the Terms & Conditions and Privacy Policy.
              </span>
            </label>

            {message && <p className="auth-message">{message}</p>}

            <button type="submit" className="auth-submit">
              {submitting ? 'Creating account…' : 'Create Account'} <FiArrowRight />
            </button>
          </form>

          <p className="auth-signup-text">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>

          <p className="auth-security-note">
            Your green journey starts here.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Signup

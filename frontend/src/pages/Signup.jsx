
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
    whatsappNumber: '',
    whatsappSameAsContact: false,
    password: '',
    confirmPassword: ''
  })
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [selectedRole, setSelectedRole] = useState('customer')

  const handleChange = (e) => {
    const name = e.target.name
    const value = e.target.value
    setFormData({
      ...formData,
      [name]: name === 'whatsappSameAsContact' ? value === 'true' : value
    })
  }

  const roleConfigs = {
    customer: {
      title: 'Customer Registration',
      eyebrow: 'FAST & SIMPLE REGISTRATION',
      description: 'Create your Mali.pk customer account and discover a smarter way to care for your plants, gardens and green spaces.',
      fields: ['fullName', 'email', 'phone'],
      fieldLabels: {
        fullName: 'Full Name',
        email: 'Email Address',
        phone: 'Contact Number'
      },
      placeholder: {
        fullName: 'Enter your full name',
        email: 'Enter your email',
        phone: 'e.g. 03XXXXXXXXX'
      },
      submit: 'Create Account',
      successRoute: '/customer-dashboard',
      themeClass: 'customer'
    },
    gardener: {
      title: 'Gardener Registration',
      eyebrow: 'EARTHY FOREST THEME',
      description: 'Share your gardening expertise with the Mali.pk community. Fill in your details to join our network of professional gardeners.',
      fields: ['fullName', 'email', 'phone', 'whatsappNumber', 'whatsappSameAsContact', 'city', 'serviceAreas', 'experience', 'hourlyRate', 'specialties', 'cnicNumber', 'cnicDocument'],
      fieldLabels: {
        fullName: 'Full Name',
        email: 'Email Address',
        phone: 'Contact Number',
        whatsappNumber: 'WhatsApp Number',
        whatsappSameAsContact: 'Same as Contact Number',
        city: 'City',
        serviceAreas: 'Service Areas',
        experience: 'Experience (Years)',
        hourlyRate: 'Hourly Rate (PKR)',
        specialties: 'Specialties',
        cnicNumber: 'CNIC Number',
        cnicDocument: 'CNIC Document'
      },
      placeholder: {
        fullName: 'Enter your full name',
        email: 'Enter your email',
        phone: 'e.g. 03XXXXXXXXX',
        whatsappNumber: 'Enter your WhatsApp number',
        city: 'Enter your city',
        serviceAreas: 'e.g. DHA, Clifton',
        experience: 'e.g. 3',
        hourlyRate: 'e.g. 2000',
        specialties: 'e.g. Lawn Care, Pruning',
        cnicNumber: 'e.g. 42101-1234567-1',
        cnicDocument: 'Upload CNIC'
      },
      submit: 'Create Gardener Profile',
      successRoute: '/provider-dashboard?tab=whatsapp',
      themeClass: 'gardener'
    },
    plantdoctor: {
      title: 'Plant Doctor Registration',
      eyebrow: 'BOTANICAL CLINICAL THEME',
      description: 'Register as a plant consultation expert on Mali.pk. Share your qualifications and help plant owners diagnose and treat their green friends.',
      fields: ['fullName', 'email', 'phone', 'whatsappNumber', 'whatsappSameAsContact', 'city', 'qualification', 'university', 'specialization', 'consultationFee', 'licenseNumber', 'degreeDocument'],
      fieldLabels: {
        fullName: 'Full Name',
        email: 'Email Address',
        phone: 'Contact Number',
        whatsappNumber: 'WhatsApp Number',
        whatsappSameAsContact: 'Same as Contact Number',
        city: 'City',
        qualification: 'Qualification/Degree',
        university: 'University/Institute',
        specialization: 'Specialization',
        consultationFee: 'Consultation Fee (PKR)',
        licenseNumber: 'License/Registration Number',
        degreeDocument: 'Degree/CNIC Document'
      },
      placeholder: {
        fullName: 'Enter your full name',
        email: 'Enter your email',
        phone: 'e.g. 03XXXXXXXXX',
        whatsappNumber: 'Enter your WhatsApp number',
        city: 'Enter your city',
        qualification: 'e.g. BSc Agriculture',
        university: 'Enter university name',
        specialization: 'e.g. Plant Pathology',
        consultationFee: 'e.g. 500',
        licenseNumber: 'e.g. PD-12345',
        degreeDocument: 'Upload documents'
      },
      submit: 'Create Plant Doctor Profile',
      successRoute: '/plant-doctor-dashboard?tab=whatsapp',
      themeClass: 'plantdoctor'
    },
    nurseryvendor: {
      title: 'Nursery Vendor Registration',
      eyebrow: 'WARM BOTANICAL GOLD THEME',
      description: 'Become a nursery vendor on Mali.pk. List your plants and connect with customers looking for greenery.',
      fields: ['fullName', 'email', 'phone', 'whatsappNumber', 'whatsappSameAsContact', 'nurseryName', 'city', 'nurseryAddress', 'categories'],
      fieldLabels: {
        fullName: 'Full Name',
        email: 'Email Address',
        phone: 'Contact Number',
        whatsappNumber: 'WhatsApp Number',
        whatsappSameAsContact: 'Same as Contact Number',
        nurseryName: 'Nursery/Shop Name',
        city: 'City',
        nurseryAddress: 'Complete Nursery Address',
        categories: 'Plant Categories'
      },
      placeholder: {
        fullName: 'Enter your full name',
        email: 'Enter your email',
        phone: 'e.g. 03XXXXXXXXX',
        whatsappNumber: 'Enter your WhatsApp number',
        nurseryName: 'Enter nursery name',
        city: 'Enter your city',
        nurseryAddress: 'Enter full address',
        categories: 'e.g. Flowering Plants, Succulents'
      },
      submit: 'Create Nursery Vendor Profile',
      successRoute: '/provider-dashboard?tab=whatsapp',
      themeClass: 'nurseryvendor'
    }
  }

  const config = roleConfigs[selectedRole] || roleConfigs.customer

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    // Validate required fields based on role
    for (const field of config.fields) {
      if (field === 'whatsappNumber' || field === 'whatsappSameAsContact') {
        if (field === 'whatsappSameAsContact') continue
        if (!formData.whatsappNumber) {
          setMessage(`Please enter your WhatsApp number.`)
          return
        }
      } else if (!formData[field]) {
        setMessage(`Please fill in ${field}.`)
        return
      }
    }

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
      // Build signup payload with all role-specific fields
      const signupPayload = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: selectedRole,
        whatsappNumber: formData.whatsappNumber,
        whatsappSameAsContact: formData.whatsappSameAsContact
      }

      // Add role-specific fields
      config.fields.forEach(field => {
        if (field !== 'whatsappNumber' && field !== 'whatsappSameAsContact' && field !== 'password' && field !== 'confirmPassword') {
          signupPayload[field] = formData[field] || ''
        }
      })

      await signUp(signupPayload)
      // Route based on selected role
      navigate(config.successRoute || '/customer-dashboard', { replace: true })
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
              {['customer', 'gardener', 'plantdoctor', 'nurseryvendor'].map((r) => {
                const isSelected = selectedRole === r
                // Emerald Green palette - no blue buttons
                const emeraldDark = '#1a5f44'
                const emeraldLight = '#38a56f'
                const textColor = '#f0fdf4'
                const borderColor = '#d1e8dd'
                return (
                  <button
                    key={r}
                    type="button"
                    style={{
                      padding: '6px 12px',
                      border: `1px solid ${isSelected ? emeraldDark : borderColor}`,
                      borderRadius: '4px',
                      background: isSelected ? emeraldDark : 'white',
                      color: isSelected ? textColor : '#333',
                      fontSize: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onClick={() => setSelectedRole(r)}
                  >
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </button>
                )
              })}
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

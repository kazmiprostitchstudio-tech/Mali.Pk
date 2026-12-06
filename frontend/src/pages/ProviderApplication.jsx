
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiBriefcase,
  FiUpload,
  FiFileText,
  FiArrowRight,
  FiFeather,
  FiCheckCircle
} from 'react-icons/fi'
import '../App.css'

const CURRENT_YEAR = new Date().getFullYear()

function ProviderApplication() {
  const navigate = useNavigate()
  const [providerType, setProviderType] = useState('Plant Doctor')
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    experience: '',
    qualification: '',
    description: ''
  })
  const [profilePhoto, setProfilePhoto] = useState(null)
  const [documents, setDocuments] = useState([])
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!profilePhoto) {
      setMessage('Please upload your profile photo.')
      return
    }

    if (documents.length === 0) {
      setMessage('Please upload at least one supporting document.')
      return
    }

    setSubmitting(true)
    try {
      const payload = new FormData()
      payload.append('providerType', providerType)
      Object.entries(formData).forEach(([key, value]) => payload.append(key, value))
      payload.append('profilePhoto', profilePhoto)
      documents.forEach((file) => payload.append('documents', file))
      const result = await api('/services/applications', {
        method: 'POST',
        body: payload
      }, false)
      sessionStorage.setItem('malli.applicationReference', result.application.reference)
      navigate('/application-status', { state: { reference: result.application.reference } })
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="provider-page">
      <header className="provider-header">
        <Link to="/" className="provider-logo">
          <FiFeather /> Mali<span>.pk</span>
        </Link>
        <Link to="/login" className="provider-login">
          Already registered? Sign in
        </Link>
      </header>

      <section className="provider-hero">
        <span className="provider-eyebrow">JOIN THE MALI.PK COMMUNITY</span>
        <h1>Share your expertise. <span>Grow with us.</span></h1>
        <p>
          Become a trusted professional on Mali.pk and connect with
          customers looking for quality gardening services.
        </p>
      </section>

      <main className="provider-form-container">
        <div className="provider-form-heading">
          <h2>Professional Application</h2>
          <p>Complete the form below to apply as a Mali.pk service provider.</p>
        </div>

        <form className="provider-form" onSubmit={handleSubmit}>
          <label className="provider-label">Choose your provider type</label>

          <div className="provider-type-grid">
            {['Plant Doctor', 'Gardener', 'Nursery Vendor'].map((type) => (
              <button
                type="button"
                key={type}
                className={providerType === type ? 'provider-type active' : 'provider-type'}
                onClick={() => setProviderType(type)}
              >
                <FiBriefcase />
                <span>{type}</span>
                {providerType === type && <FiCheckCircle className="provider-selected" />}
              </button>
            ))}
          </div>

          <div className="provider-section-title">
            <FiUser /> Personal Information
          </div>

          <div className="provider-fields-grid">
            <div className="provider-field">
              <label htmlFor="provider-name">Full Name *</label>
              <div className="provider-input">
                <FiUser />
                <input id="provider-name" name="fullName" placeholder="Your full name" value={formData.fullName} onChange={handleChange} required />
              </div>
            </div>

            <div className="provider-field">
              <label htmlFor="provider-email">Email Address *</label>
              <div className="provider-input">
                <FiMail />
                <input id="provider-email" name="email" type="email" placeholder="Your email address" value={formData.email} onChange={handleChange} required />
              </div>
            </div>

            <div className="provider-field">
              <label htmlFor="provider-phone">Phone Number *</label>
              <div className="provider-input">
                <FiPhone />
                <input id="provider-phone" name="phone" type="tel" placeholder="03XXXXXXXXX" value={formData.phone} onChange={handleChange} required />
              </div>
            </div>

            <div className="provider-field">
              <label htmlFor="provider-city">City *</label>
              <div className="provider-input">
                <FiMapPin />
                <input id="provider-city" name="city" placeholder="Your city" value={formData.city} onChange={handleChange} required />
              </div>
            </div>
          </div>

          <div className="provider-section-title">
            <FiBriefcase /> Professional Information
          </div>

          <div className="provider-fields-grid">
            <div className="provider-field">
              <label htmlFor="provider-experience">Years of Experience *</label>
              <select id="provider-experience" name="experience" value={formData.experience} onChange={handleChange} required>
                <option value="">Select experience</option>
                <option value="Less than 1 year">Less than 1 year</option>
                <option value="1-3 years">1–3 years</option>
                <option value="3-5 years">3–5 years</option>
                <option value="5-10 years">5–10 years</option>
                <option value="10+ years">10+ years</option>
              </select>
            </div>

            <div className="provider-field">
              <label htmlFor="provider-qualification">
                {providerType === 'Nursery Vendor' ? 'Business / Nursery Name *' : 'Qualification / Specialization *'}
              </label>
              <input
                id="provider-qualification"
                name="qualification"
                placeholder={providerType === 'Nursery Vendor' ? 'Your business name' : 'Your qualification or specialization'}
                value={formData.qualification}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="provider-field provider-description">
            <label htmlFor="provider-description">Tell us about your work *</label>
            <textarea
              id="provider-description"
              name="description"
              rows="5"
              placeholder="Describe your experience, services and expertise..."
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="provider-section-title">
            <FiUpload /> Upload Documents
          </div>

          <div className="provider-fields-grid">
            <div className="provider-field">
              <label htmlFor="provider-photo">Profile Photo *</label>
              <label className="provider-upload" htmlFor="provider-photo">
                <FiUser />
                <span>{profilePhoto ? profilePhoto.name : 'Choose profile photo'}</span>
                <input
                  id="provider-photo"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProfilePhoto(e.target.files[0] || null)}
                  
                />
              </label>
            </div>

            <div className="provider-field">
              <label htmlFor="provider-documents">Certificates / Supporting Documents *</label>
              <label className="provider-upload" htmlFor="provider-documents">
                <FiFileText />
                <span>{documents.length ? `${documents.length} file(s) selected` : 'Choose documents'}</span>
                <input
                  id="provider-documents"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  multiple
                  onChange={(e) => setDocuments(Array.from(e.target.files))}
                  
                />
              </label>
            </div>
          </div>

          <p className="provider-upload-note">
            Accepted document formats: PDF, JPG and PNG.
          </p>

          {message && (
            <div className="provider-message">
              {message}
            </div>
          )}

          <button type="submit" className="provider-submit">
            {submitting ? 'Submitting…' : 'Submit Application'} <FiArrowRight />
          </button>

          <p className="provider-pending-note">
            <FiCheckCircle />
            All applications are reviewed by the Mali.pk administration team.
            Dashboard access is available only after approval.
          </p>
        </form>
      </main>

      <footer className="provider-footer">
        © {CURRENT_YEAR} Mali.pk. Growing greener, together.
      </footer>
    </div>
  )
}

export default ProviderApplication

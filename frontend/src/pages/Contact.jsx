
import { useState } from 'react'
import {
  FiMail,
  FiPhone,
  FiMapPin,
  FiClock,
  FiSend,
  FiCheckCircle
} from 'react-icons/fi'
import '../App.css'
import { api, jsonBody } from '../lib/api'

function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const [submitted, setSubmitted] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      await api('/services/contact', { method: 'POST', body: jsonBody(form) }, false)
      setSubmitted(true)
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="site-wrapper">

      <section className="contact-hero">
        <div className="container">
          <span className="section-tag">GET IN TOUCH</span>
          <h1>We'd Love to Hear From You.</h1>
          <p>
            Have a question, suggestion or need help?
            Our team would be happy to hear from you.
          </p>
        </div>
      </section>

      <section className="contact-section section-padding">
        <div className="container contact-grid">

          <div className="contact-info">
            <span className="section-tag">CONTACT INFORMATION</span>
            <h2>Let's Start a Conversation</h2>
            <p>
              Reach out to us for assistance, partnership inquiries
              or any questions about Mali.pk.
            </p>

            <div className="contact-info-item">
              <span><FiMail /></span>
              <div>
                <h3>Email Us</h3>
                <p>hello@mali.pk</p>
              </div>
            </div>

            <div className="contact-info-item">
              <span><FiPhone /></span>
              <div>
                <h3>Call Us</h3>
                <p>Contact details coming soon</p>
              </div>
            </div>

            <div className="contact-info-item">
              <span><FiMapPin /></span>
              <div>
                <h3>Our Location</h3>
                <p>Pakistan</p>
              </div>
            </div>

            <div className="contact-info-item">
              <span><FiClock /></span>
              <div>
                <h3>Working Hours</h3>
                <p>Monday – Saturday</p>
              </div>
            </div>
          </div>

          <div className="contact-form-card">
            <h2>Send Us a Message</h2>
            <p>Fill out the form and let us know how we can help.</p>

            {submitted && (
              <div className="contact-success">
                <FiCheckCircle />
                Your message has been sent to the Mali.pk team.
              </div>
            )}
            {message && <p role="alert" className="auth-message">{message}</p>}

            <form onSubmit={handleSubmit}>
              <label>Your Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />

              <label>Subject</label>
              <input
                name="subject"
                value={form.subject}
                onChange={handleChange}
                placeholder="What is this about?"
                required
              />

              <label>Your Message</label>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                rows="5"
                required
              />

              <button type="submit" className="btn contact-submit">
                {submitting ? 'Sending…' : 'Send Message'} <FiSend />
              </button>
            </form>
          </div>

        </div>
      </section>

    </div>
  )
}

export default Contact

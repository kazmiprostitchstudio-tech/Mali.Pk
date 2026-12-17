
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FiSearch,
  FiCheckCircle,
  FiClock,
  FiCamera,
  FiMessageCircle,
  FiArrowRight,
  FiChat
} from 'react-icons/fi'
import '../App.css'
import { api } from '../lib/api'
import { useAuth } from '../context/authContext'
import { formatPhoneNumber, getWhatsAppLink, openWhatsAppChat } from '../utils/whatsapp'

function PlantDoctors() {
  const { user } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [searchText, setSearchText] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadDoctors() {
      setLoading(true)
      setError('')
      try {
        const query = new URLSearchParams({ type: 'plantdoctor' })
        if (searchText.trim()) query.set('search', searchText.trim())
        const result = await api(`/services/providers?${query}`)
        if (active) setDoctors(result.items)
      } catch (requestError) {
        if (active) setError(requestError.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadDoctors()
    return () => { active = false }
  }, [searchText])

  return (
    <div className="site-wrapper">

      <section className="doctors-hero">
        <div className="container doctors-hero-content">
          <span className="section-tag">MALI.PK PLANT DOCTORS</span>
          <h1>Healthy Plants Start with Expert Care.</h1>
          <p>
            Connect with plant health specialists, get expert advice
            and find solutions for your plant problems.
          </p>

          <form className="doctor-search" onSubmit={(event) => event.preventDefault()}>
            <FiSearch />
            <input
              type="text"
              placeholder="Search plant doctors or specialties..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          <div className="doctor-hero-features">
            <span><FiCheckCircle /> Expert Guidance</span>
            <span><FiCheckCircle /> Plant Diagnosis</span>
            <span><FiCheckCircle /> Online Consultation</span>
          </div>
        </div>
      </section>

      <section className="doctor-process section-padding">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">HOW IT WORKS</span>
            <h2>Get Help for Your Plants in 3 Steps</h2>
          </div>

          <div className="process-grid">
            <div className="process-card">
              <FiCamera />
              <h3>1. Share Plant Photos</h3>
              <p>Upload clear photos and explain the symptoms of your plant.</p>
            </div>

            <div className="process-card">
              <FiSearch />
              <h3>2. Get Expert Diagnosis</h3>
              <p>A plant doctor reviews the issue and identifies possible causes.</p>
            </div>

            <div className="process-card">
              <FiMessageCircle />
              <h3>3. Receive a Solution</h3>
              <p>Get treatment advice and instructions to care for your plant.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="doctor-list-section section-padding">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">MEET OUR EXPERTS</span>
            <h2>Find Your Plant Doctor</h2>
            <p>Explore plant specialists and their areas of expertise.</p>
          </div>

          {loading && <p role="status">Loading plant doctors…</p>}
          {error && <p role="alert">{error}</p>}
          {!loading && !error && doctors.length === 0 && <p>No approved plant doctors match your search yet.</p>}
          <div className="doctor-grid">
            {doctors.map((doctor) => (
              <div className="doctor-card" key={doctor._id}>
                <img src={doctor.provider?.profilePhoto || '/favicon.svg'} alt={doctor.fullName} />

                <div className="doctor-card-content">
                  <h3>{doctor.fullName}</h3>
                  <p className="doctor-qualification">{doctor.provider?.qualification || 'Plant health specialist'}</p>
                  <p><FiClock /> {doctor.provider?.experience || 'Experience not listed'}</p>
                  <p><FiCheckCircle /> {doctor.provider?.specialization || doctor.provider?.description || 'Plant care'}</p>

                  <div className="doctor-card-footer">
                    <strong>Contact for fees</strong>
                    <Link to={`/request-service?type=consultation&providerId=${doctor._id}`}>Consult Now <FiArrowRight /></Link>
                    {doctor.provider?.whatsappNumber && (
                      <button type="button" className="whatsapp-btn" onClick={(e) => {
                        e.stopPropagation()
                        const formattedNumber = formatPhoneNumber(doctor.provider.whatsappNumber)
                        openWhatsAppChat(formattedNumber, 'plantdoctor', doctor.fullName)
                      }}>
                        <FiChat /> Chat
                      </button>
                    )}
                    {user && <Link to={`/messages/${doctor._id}`}>Message</Link>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="doctor-cta section-padding">
        <div className="container">
          <h2>Need Help with a Plant Problem?</h2>
          <p>Connect with a plant care expert and get guidance.</p>
          <Link to="/request-service?type=consultation" className="btn">
            Get Plant Consultation <FiArrowRight />
          </Link>
        </div>
      </section>

    </div>
  )
}

export default PlantDoctors

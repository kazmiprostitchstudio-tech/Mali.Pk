
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FiSearch,
  FiMapPin,
  FiCheckCircle,
  FiScissors,
  FiHome,
  FiCalendar,
  FiArrowRight,
  FiMessageCircle
} from 'react-icons/fi'
import '../App.css'
import { api } from '../lib/api'
import HireMaliModal from '../components/HireMaliModal'
import { formatPhoneNumber, getWhatsAppLink, openWhatsAppChat } from '../utils/whatsapp'

function FindGardener() {
  const [selectedGardener, setSelectedGardener] = useState(null)
  const [bookingNotice, setBookingNotice] = useState('')
  const [gardeners, setGardeners] = useState([])
  const [searchText, setSearchText] = useState('')
  const [city, setCity] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadGardeners() {
      setLoading(true)
      setError('')
      try {
        const query = new URLSearchParams({ type: 'gardener' })
        if (searchText.trim()) query.set('search', searchText.trim())
        if (city) query.set('city', city)
        const result = await api(`/services/providers?${query}`)
        if (active) setGardeners(result.items)
      } catch (requestError) {
        if (active) setError(requestError.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadGardeners()
    return () => { active = false }
  }, [searchText, city])

  return (
    <div className="site-wrapper">
      {bookingNotice && <p className="mali-booking-notice" role="status">{bookingNotice}</p>}
      <HireMaliModal
        gardener={selectedGardener}
        onClose={() => setSelectedGardener(null)}
        onSuccess={() => {
          setSelectedGardener(null)
          setBookingNotice('Your booking request was sent. You can follow updates from your customer dashboard.')
        }}
      />

      <section className="gardener-hero">
        <div className="container">
          <span className="section-tag">PROFESSIONAL GARDENERS</span>
          <h1>Find the Right Gardener for Your Green Space.</h1>
          <p>
            Connect with gardening professionals for home garden
            care, landscaping, pruning and maintenance.
          </p>

          <form className="gardener-search" onSubmit={(event) => event.preventDefault()}>
            <FiSearch />
            <input
              placeholder="Search by service or gardener..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
            <select value={city} onChange={(event) => setCity(event.target.value)}>
              <option value="">All cities</option>
              <option value="Karachi">Karachi</option>
              <option value="Lahore">Lahore</option>
              <option value="Islamabad">Islamabad</option>
            </select>
            <button type="submit">Search</button>
          </form>
        </div>
      </section>

      <section className="gardener-categories section-padding">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">GARDENING SERVICES</span>
            <h2>What Do You Need?</h2>
          </div>

          <div className="gardener-category-grid">
            <div className="gardener-category">
              <FiHome />
              <h3>Home Garden Care</h3>
              <p>Regular plant care and garden maintenance.</p>
            </div>

            <div className="gardener-category">
              <FiScissors />
              <h3>Pruning & Trimming</h3>
              <p>Professional trimming and plant shaping.</p>
            </div>

            <div className="gardener-category">
              <FiMapPin />
              <h3>Landscape Design</h3>
              <p>Beautiful outdoor garden planning and setup.</p>
            </div>

            <div className="gardener-category">
              <FiCalendar />
              <h3>Regular Maintenance</h3>
              <p>Schedule regular visits for your garden.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="gardener-list-section section-padding">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">MEET OUR GARDENERS</span>
            <h2>Explore Garden Professionals</h2>
            <p>Find gardening support for your home and outdoor spaces.</p>
          </div>

          {loading && <p role="status">Loading gardeners…</p>}
          {error && <p role="alert">{error}</p>}
          {!loading && !error && gardeners.length === 0 && <p>No approved gardeners match your search yet.</p>}
          <div className="gardener-grid">
            {gardeners.map((gardener) => (
              <div className="gardener-card" key={gardener._id}>
                <img src={gardener.provider?.profilePhoto || '/favicon.svg'} alt={gardener.fullName} />

                <div className="gardener-card-content">
                  <h3>{gardener.fullName}</h3>
                  <p className="gardener-service">{gardener.provider?.specialization || 'Gardening professional'}</p>

                  <p><FiCheckCircle /> {gardener.provider?.experience || 'Experience not listed'}</p>
                  <p><FiMapPin /> {gardener.provider?.city || 'Pakistan'}</p>

                  <div className="gardener-card-footer">
                    <strong>Contact for pricing</strong>
                    <button type="button" onClick={() => {
                      setBookingNotice('')
                      setSelectedGardener(gardener)
                    }}>
                      Book Now <FiArrowRight />
                    </button>
                    {gardener.provider?.whatsappNumber && (
                      <button type="button" className="whatsapp-btn" onClick={(e) => {
                        e.stopPropagation()
                        const formattedNumber = formatPhoneNumber(gardener.provider.whatsappNumber)
                        openWhatsAppChat(formattedNumber, 'gardener', gardener.fullName)
                      }}>
                        <FiMessageCircle /> Chat
                      </button>
                    )}
                    <Link to={`/messages/${gardener._id}`}>Message</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="gardener-cta section-padding">
        <div className="container">
          <h2>Are You a Professional Gardener?</h2>
          <p>Join Mali.pk and connect with customers looking for gardening services.</p>
          <Link to="/signup" className="btn">
            Apply as a Gardener <FiArrowRight />
          </Link>
        </div>
      </section>

    </div>
  )
}

export default FindGardener


import {
  FiArrowRight,
  FiMenu,
  FiX,
  FiFeather,
  FiSun,
  FiDroplet,
  FiCalendar,
  FiShield,
  FiUsers,
  FiHeart,
  FiCheckCircle,
  FiInstagram,
  FiFacebook,
  FiMail,
  FiPhone,
  FiMapPin,
} from 'react-icons/fi'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'

const CURRENT_YEAR = new Date().getFullYear()

const services = [
  {
    icon: <FiFeather />,
    title: 'Plant Care',
    description: 'Keep your plants healthy with expert care tips and personalized guidance.',
  },
  {
    icon: <FiSun />,
    title: 'Garden Design',
    description: 'Turn your outdoor space into a beautiful, refreshing green sanctuary.',
  },
  {
    icon: <FiDroplet />,
    title: 'Plant Consultation',
    description: 'Get help identifying plant problems and finding the right solutions.',
  },
  {
    icon: <FiCalendar />,
    title: 'Gardener Booking',
    description: 'Find skilled gardening professionals for your home and garden.',
  },
]

const benefits = [
  'Verified gardening professionals',
  'Expert plant health consultations',
  'Convenient appointment booking',
  'Guidance for every growing season',
]

function Home() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site-wrapper">
      <div className="topbar">
        <div className="container topbar-inner">
          <span><FiMapPin /> Growing greener communities across Pakistan</span>
          <span className="topbar-right"><FiMail /> hello@mali.pk</span>
        </div>
      </div>

      <header className="navbar sticky-nav">
        <div className="container nav-inner">

          <Link className="brand" to="/" onClick={closeMenu}>
            <span className="brand-icon"><FiFeather /></span>
            <span>Mali<span className="brand-dot">.</span>pk</span>
          </Link>

          <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
            <Link to="/" onClick={closeMenu}>Home</Link>
            <Link to="/marketplace" onClick={closeMenu}>Marketplace</Link>
            <Link to="/find-a-gardener" onClick={closeMenu}>Gardeners</Link>
            <Link to="/plant-doctors" onClick={closeMenu}>Plant Doctors</Link>
          </nav>

          <div className="nav-actions">
            <Link className="login-link" to="/login">Log in</Link>
            <Link className="btn btn-small" to="/signup">
              Get Started <FiArrowRight />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="container hero-content">
            <div className="hero-copy">
              <h1>Grow a greener life, <em>one plant</em> at a time.</h1>
              <p>Your all-in-one destination for plant care, expert advice, and professional gardening services.</p>
              <div className="hero-buttons">
                <Link className="btn" to="/marketplace">Explore Marketplace</Link>
                <Link className="btn btn-outline-light" to="/find-a-gardener">Hire a Gardener</Link>
              </div>
            </div>
            <div className="search-bar-wrap">
              <input type="text" placeholder="Search for plants, products, or services..." />
              <button className="btn">Search</button>
            </div>
          </div>
        </section>

        <section className="featured-gardeners">
          <div className="container">
            <h2>Hire Verified Pakistani Gardeners</h2>
            <div className="gardener-list">
              {/* Mock Gardener Data */}
              <div className="gardener-card">
                <div className="avatar">A</div>
                <h3>Ahmed Raza</h3>
                <span className="verified-pill"><FiCheckCircle /> 100% Verified</span>
                <p>Expert in lawn maintenance and seasonal planting.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="featured-nurseries">
          <div className="container">
            <h2>Verified Nurseries Near You</h2>
            <div className="nursery-list">
              {/* Mock Nursery Data */}
              <div className="nursery-card">
                <div className="cover-image" style={{ background: '#ddd' }}></div>
                <h3>Lahore Plant Hub</h3>
                <p>Gulberg, Lahore</p>
                <div className="rating">★★★★☆</div>
              </div>
            </div>
          </div>
        </section>

        <section className="featured-products">
          <div className="container">
            <h2>Garden Marketplace</h2>
            <div className="product-list">
              {/* Mock Product Data */}
              <div className="product-card">
                <div className="product-image" style={{ background: '#eee' }}></div>
                <h3>Monsterra Deliciosa</h3>
                <span className="price">Rs. 2,500</span>
                <Link className="btn btn-small" to="/marketplace">Add to Cart</Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-bottom">
          <span>© {CURRENT_YEAR} Mali.pk. All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}

export default Home

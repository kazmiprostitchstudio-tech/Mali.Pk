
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

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site-wrapper">
  <div className="topbar">
    <div className="container topbar-inner">
      <span><FiMapPin /> Growing greener communities across Pakistan</span>
      <span className="topbar-right"><FiMail /> hello@mali.pk <a className="topbar-admin-link" href="https://control.mali.pk/login">Admin Login</a></span>
    </div>
  </div>

  <header className="navbar">
    <div className="container nav-inner">

      <Link className="brand" to="/" onClick={closeMenu}>
        <span className="brand-icon"><FiFeather /></span>
        <span>Mali<span className="brand-dot">.</span>pk</span>
      </Link>

      <button
        className="menu-toggle"
        aria-label="Toggle navigation"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <FiX /> : <FiMenu />}
      </button>

      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <Link to="/" onClick={closeMenu}>Home</Link>
        <Link to="/about" onClick={closeMenu}>About</Link>
        <Link to="/services" onClick={closeMenu}>Services</Link>
        <Link to="/marketplace" onClick={closeMenu}>Marketplace</Link>
        <Link to="/community" onClick={closeMenu}>Community</Link>
        <Link to="/plant-doctors" onClick={closeMenu}>Plant Doctors</Link>
        <Link to="/find-a-gardener" onClick={closeMenu}>Find a Gardener</Link>
        <Link to="/contact" onClick={closeMenu}>Contact</Link>
        <a className="admin-login-link" href="https://control.mali.pk/login" onClick={closeMenu}>Admin Login</a>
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
        <section className="hero-section" id="home">
          <div className="hero-overlay"></div>
          <div className="container hero-content">
            <div className="hero-copy">
              <span className="eyebrow hero-eyebrow"><FiFeather /> YOUR GARDENING PARTNER</span>
              <h1>Grow a greener life, <em>one plant</em> at a time.</h1>
              <p>
                Your all-in-one destination for plant care, expert advice,
                gardening services and a healthier, happier green space.
              </p>
              <div className="hero-buttons">
                <a className="btn" href="#services">Explore Services <FiArrowRight /></a>
                <a className="btn btn-outline-light" href="#about">Discover Mali.pk</a>
                <a className="btn btn-outline-light" href="https://control.mali.pk/login">Control Panel <FiArrowRight /></a>
              </div>
              <div className="hero-note">
                <span className="hero-note-icon"><FiHeart /></span>
                <span>Helping every plant lover grow with confidence.</span>
              </div>
            </div>
          </div>
          <div className="hero-bottom container">
            <span>ROOTED IN NATURE. GROWING TOGETHER.</span>
            <span>01 — 04</span>
          </div>
        </section>

        <section className="trust-strip">
          <div className="container trust-inner">
            <div><FiShield /><span>Trusted Professionals</span></div>
            <div><FiFeather /><span>Plant Care Guidance</span></div>
            <div><FiUsers /><span>Growing Community</span></div>
            <div><FiHeart /><span>Made for Plant Lovers</span></div>
          </div>
        </section>

        <section className="section about-section" id="about">
          <div className="container about-grid">
            <div className="about-images">
              <img
                className="about-main-image"
                src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1000&q=85"
                alt="Gardener caring for plants"
              />
              <div className="about-small-card">
                <span className="small-card-icon"><FiFeather /></span>
                <strong>Grow with care</strong>
                <span>Every plant deserves attention.</span>
              </div>
            </div>
            <div className="about-copy">
              <span className="eyebrow">WELCOME TO MALI.PK</span>
              <h2>Bringing people and plants <em>closer together.</em></h2>
              <p>
                Mali.pk is an integrated horticultural and gardening ecosystem
                designed to make plant care easier. Whether you are growing your
                first houseplant or managing a beautiful garden, we connect you
                with the knowledge and people you need.
              </p>
              <ul className="benefit-list">
                {benefits.map((benefit) => (
                  <li key={benefit}><FiCheckCircle /> {benefit}</li>
                ))}
              </ul>
              <a className="text-link" href="#services">Learn more about us <FiArrowRight /></a>
            </div>
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="container">
            <div className="section-heading">
              <span className="eyebrow">WHAT WE OFFER</span>
              <h2>Everything your garden <em>needs to thrive.</em></h2>
              <p>From expert plant advice to professional gardening help, find it all in one place.</p>
            </div>
            <div className="service-grid">
              {services.map((service, index) => (
                <article className="service-card" key={service.title}>
                  <span className="service-number">0{index + 1}</span>
                  <div className="service-icon">{service.icon}</div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <a href="#contact" aria-label={`Explore ${service.title}`}><FiArrowRight /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="doctor-section" id="doctors">
          <div className="container doctor-grid">
            <div className="doctor-copy">
              <span className="eyebrow light-eyebrow">PLANT HEALTH, MADE SIMPLE</span>
              <h2>Meet your plant's <em>new best friend.</em></h2>
              <p>
                Not sure why your plant is wilting? Connect with a Plant Doctor,
                share a photo and symptoms, and get expert guidance to help your
                plants feel their best again.
              </p>
              <a className="btn btn-cream" href="#contact">Find a Plant Doctor <FiArrowRight /></a>
            </div>
            <div className="doctor-image-wrap">
              <img
                src="https://images.unsplash.com/photo-1497250681960-ef046c08a56e?auto=format&fit=crop&w=1000&q=85"
                alt="Healthy green houseplants"
              />
              <div className="doctor-image-label">
                <FiFeather />
                <span><strong>Healthy plants,</strong> happier spaces.</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section gardener-section" id="gardeners">
          <div className="container gardener-grid">
            <div className="gardener-image">
              <img
                src="https://images.unsplash.com/photo-1599685315640-4ec3e7a5a7b5?auto=format&fit=crop&w=1000&q=85"
                alt="Beautiful home garden"
              />
            </div>
            <div className="gardener-copy">
              <span className="eyebrow">YOUR GARDEN, OUR COMMUNITY</span>
              <h2>Find the right hands for your <em>green space.</em></h2>
              <p>
                Discover gardening professionals who can help with planting,
                maintenance and creating outdoor spaces you will love.
              </p>
              <a className="btn" href="#contact">Find a Gardener <FiArrowRight /></a>
            </div>
          </div>
        </section>

        <section className="join-section">
          <div className="container join-inner">
            <div>
              <span className="eyebrow light-eyebrow">BE PART OF SOMETHING GREEN</span>
              <h2>Let's grow a greener Pakistan, together.</h2>
              <p>Join the Mali.pk community and let your gardening journey bloom.</p>
            </div>
            <Link className="btn btn-cream" to="/signup">Join Mali.pk <FiArrowRight /></Link>
          </div>
        </section>
      </main>

      <footer className="footer" id="contact">
        <div className="container footer-grid">
          <div className="footer-brand">
            <a className="brand brand-light" href="#home">
              <span className="brand-icon"><FiFeather /></span>
              <span>Mali<span className="brand-dot">.</span>pk</span>
            </a>
            <p>Helping people grow healthier plants, greener spaces and stronger connections with nature.</p>
            <div className="social-links">
              <a href="#contact" aria-label="Instagram"><FiInstagram /></a>
              <a href="#contact" aria-label="Facebook"><FiFacebook /></a>
              <a href="mailto:hello@mali.pk" aria-label="Email"><FiMail /></a>
            </div>
          </div>

          <div className="footer-column">
            <h4>Explore</h4>
            <a href="#about">About Us</a>
            <a href="#services">Our Services</a>
            <a href="#doctors">Plant Doctors</a>
            <a href="#gardeners">Find a Gardener</a>
          </div>

          <div className="footer-column">
            <h4>Get Involved</h4>
            <Link to="/signup">Create an Account</Link>
            <Link to="/provider-application">Become a Provider</Link>
            <a href="#contact">Contact Us</a>
          </div>

          <div className="footer-column footer-contact">
            <h4>Get in touch</h4>
            <span><FiMail /> hello@mali.pk</span>
            <span><FiPhone /> Contact details coming soon</span>
            <span><FiMapPin /> Pakistan</span>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {CURRENT_YEAR} Mali.pk. All rights reserved.</span>
          <span>Made with care for a greener tomorrow <FiFeather /></span>
        </div>
      </footer>
    </div>
  )
}

export default App

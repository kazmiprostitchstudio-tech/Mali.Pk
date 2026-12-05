
import { Link } from 'react-router-dom';

import {
  FiArrowUpRight,
  FiCheck,
  FiMapPin,
  FiShield,
  FiStar
} from 'react-icons/fi';

import './Hero.css';

function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-container">

        <div className="hero-content">

          <div className="hero-label">
            <span className="hero-label-icon">
              <FiCheck />
            </span>
            YOUR GARDEN, OUR PASSION
          </div>

          <h1>
            Find the right
            <span> gardener </span>
            to bring your garden to life.
          </h1>

          <p className="hero-description">
            Connect with trusted gardening professionals near you.
            From everyday garden care to complete landscape makeovers,
            find the right expert for every green space.
          </p>

          <div className="hero-buttons">

            <Link to="/find-gardeners" className="hero-primary-btn">
              Find a Gardener
              <FiArrowUpRight />
            </Link>

            <a href="#how-it-works" className="hero-secondary-btn">
              How it works
            </a>

          </div>

          <div className="hero-trust">
            <div className="hero-trust-icon">
              <FiShield />
            </div>

            <div>
              <strong>Trusted Professionals</strong>
              <span>Quality gardening services, made simple.</span>
            </div>
          </div>

          <div className="hero-stats">

            <div className="hero-stat">
              <h3>500<span>+</span></h3>
              <p>Garden Lovers</p>
            </div>

            <div className="hero-stat-divider"></div>

            <div className="hero-stat">
              <h3>100<span>+</span></h3>
              <p>Expert Gardeners</p>
            </div>

            <div className="hero-stat-divider"></div>

            <div className="hero-stat">
              <h3>4.9<span>/5</span></h3>
              <p>Customer Rating</p>
            </div>

          </div>

        </div>

        <div className="hero-visual">

          <div className="hero-image-wrapper">
            <img
              src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1000&q=85"
              alt="Professional gardening and plant care"
              className="hero-main-image"
            />

            <div className="hero-image-overlay"></div>

            <div className="hero-image-caption">
              <span>GROW A GREENER TOMORROW</span>
              <h3>Nature begins at home.</h3>
            </div>
          </div>

          <div className="hero-location-card">
            <div className="hero-location-icon">
              <FiMapPin />
            </div>

            <div>
              <span>LOCAL EXPERTS</span>
              <strong>Near your location</strong>
            </div>
          </div>

          <div className="hero-rating-card">
            <div className="hero-rating-icon">
              <FiStar />
            </div>

            <div>
              <strong>4.9/5</strong>
              <span>Customer satisfaction</span>
            </div>
          </div>

          <div className="hero-decoration hero-decoration-one"></div>
          <div className="hero-decoration hero-decoration-two"></div>

        </div>

      </div>
    </section>
  );
}

export default Hero;

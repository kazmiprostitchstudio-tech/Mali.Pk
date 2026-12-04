
import { Link } from 'react-router-dom'
import {
  FiFeather,
  FiTarget,
  FiHeart,
  FiUsers,
  FiArrowRight,
  FiCheckCircle
} from 'react-icons/fi'
import '../App.css'

function About() {
  return (
    <div className="site-wrapper">

      <section className="about-hero">
        <div className="container">
          <span className="section-tag">ABOUT MALI.PK</span>
          <h1>Growing a Greener <br />Tomorrow, Together.</h1>
          <p>
            We are building a connected gardening ecosystem
            where every plant lover can learn, grow and thrive.
          </p>
          <Link to="/services" className="btn">
            Explore Our Services <FiArrowRight />
          </Link>
        </div>
      </section>

      <section className="about-story section-padding">
        <div className="container about-grid">
          <div>
            <span className="section-tag">OUR STORY</span>
            <h2>Making Gardening Easier for Everyone</h2>
            <p>
              Mali.pk is an integrated horticultural and gardening
              platform designed to connect plant lovers with
              trusted gardening professionals across Pakistan.
            </p>
            <p>
              Whether you need expert plant advice, a professional
              gardener or quality nursery services, Mali.pk aims
              to bring everything together in one place.
            </p>
          </div>

          <div className="about-image">
            <img
              src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900"
              alt="Beautiful green plants in a garden"
            />
          </div>
        </div>
      </section>

      <section className="about-values section-padding">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">WHAT DRIVES US</span>
            <h2>Our Mission & Values</h2>
          </div>

          <div className="value-grid">
            <div className="value-card">
              <FiTarget />
              <h3>Our Mission</h3>
              <p>
                To make professional gardening knowledge and
                services accessible to everyone.
              </p>
            </div>

            <div className="value-card">
              <FiHeart />
              <h3>Our Vision</h3>
              <p>
                To create greener homes, healthier communities
                and a more sustainable Pakistan.
              </p>
            </div>

            <div className="value-card">
              <FiUsers />
              <h3>Our Community</h3>
              <p>
                Connecting customers, plant doctors, gardeners
                and nursery vendors in one ecosystem.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-cta section-padding">
        <div className="container">
          <FiFeather className="cta-leaf" />
          <h2>Let's Grow Something Beautiful</h2>
          <p>Join the Mali.pk gardening community today.</p>
          <Link to="/signup" className="btn">
            Get Started <FiArrowRight />
          </Link>
        </div>
      </section>

    </div>
  )
}

export default About

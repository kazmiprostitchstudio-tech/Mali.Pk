import { Link } from 'react-router-dom';
import {
  FiFeather,
  FiArrowUpRight,
  FiMapPin,
  FiPhone,
  FiMail,
  FiInstagram,
  FiFacebook,
  FiLinkedin
} from 'react-icons/fi';

import './Footer.css';

function Footer() {
  return (
    <footer className="footer" id="about">
      <div className="footer-container">

        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span className="footer-logo-icon"><FiFeather /></span>
              <span>mali<span>.pk</span></span>
            </Link>

            <p>
              Bringing people and nature closer together.
              Find trusted gardening professionals and grow
              something beautiful with Mali.pk.
            </p>

            <div className="footer-socials">
              <a href="#facebook" aria-label="Facebook"><FiFacebook /></a>
              <a href="#instagram" aria-label="Instagram"><FiInstagram /></a>
              <a href="#linkedin" aria-label="LinkedIn"><FiLinkedin /></a>
            </div>
          </div>

          <div className="footer-column">
            <h3>Quick Links</h3>
            <Link to="/">Home</Link>
            <Link to="/gardeners">Find Gardeners</Link>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About Us</a>
          </div>

          <div className="footer-column">
            <h3>Our Services</h3>
            <a href="#gardeners">Garden Maintenance</a>
            <a href="#gardeners">Plant Care</a>
            <a href="#gardeners">Landscape Design</a>
            <a href="#gardeners">Lawn Care</a>
          </div>

          <div className="footer-column footer-contact">
            <h3>Get In Touch</h3>
            <p><FiMapPin /> Karachi, Pakistan</p>
            <p><FiPhone /> +92 300 0000000</p>
            <p><FiMail /> support@mali.pk</p>
            <a href="mailto:support@mali.pk" className="footer-contact-link">
              Contact Us <FiArrowUpRight />
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Mali.pk. All rights reserved.</p>

          <div>
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms & Conditions</a>
          </div>

          <span>Made with care for a greener Pakistan.</span>
        </div>

      </div>
    </footer>
  );
}

export default Footer;

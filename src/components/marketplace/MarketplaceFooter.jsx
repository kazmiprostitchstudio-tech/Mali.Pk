
import { Link } from 'react-router-dom';
import {
  Leaf,
  MapPin,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Twitter
} from 'lucide-react';

import './MarketplaceFooter.css';

function MarketplaceFooter() {
  return (
    <footer className="market-footer" id="about">

      <div className="market-footer-container">

        <div className="market-footer-main">

          {/* Brand */}
          <div className="market-footer-brand">
            <Link to="/marketplace" className="market-footer-logo">
              <Leaf size={28} />
              <span>Mali<span>.pk</span></span>
            </Link>

            <p>
              Bringing nature closer to you. Discover plants,
              gardening products and trusted nursery vendors
              all in one place.
            </p>

            <div className="market-footer-socials">
              <a href="https://facebook.com" target="_blank" rel="noreferrer">
                <Facebook size={18} />
              </a>

              <a href="https://instagram.com" target="_blank" rel="noreferrer">
                <Instagram size={18} />
              </a>

              <a href="https://twitter.com" target="_blank" rel="noreferrer">
                <Twitter size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="market-footer-links">
            <h3>Quick Links</h3>
            <Link to="/marketplace">Home</Link>
            <a href="#products">Shop Plants</a>
            <a href="#categories">Categories</a>
            <Link to="/cart">Shopping Cart</Link>
          </div>

          {/* Customer Support */}
          <div className="market-footer-links">
            <h3>Customer Support</h3>
            <a href="#about">About Us</a>
            <a href="mailto:support@mali.pk">Contact Us</a>
            <a href="#about">Privacy Policy</a>
            <a href="#about">Terms & Conditions</a>
          </div>

          {/* Contact */}
          <div className="market-footer-contact">
            <h3>Get In Touch</h3>

            <p>
              <MapPin size={18} />
              Karachi, Pakistan
            </p>

            <p>
              <Phone size={18} />
              +92 300 1234567
            </p>

            <p>
              <Mail size={18} />
              support@mali.pk
            </p>
          </div>

        </div>

        <div className="market-footer-bottom">
          <p>© {new Date().getFullYear()} Mali.pk. All Rights Reserved.</p>
          <p>Made with care for a greener Pakistan.</p>
        </div>

      </div>
    </footer>
  );
}

export default MarketplaceFooter;

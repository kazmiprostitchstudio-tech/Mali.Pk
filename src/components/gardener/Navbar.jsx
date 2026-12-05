
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import {
  FiMenu,
  FiX,
  FiArrowUpRight,
  FiFeather
} from 'react-icons/fi';

import './Navbar.css';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const goToSection = (event, sectionId) => {
    event.preventDefault();
    closeMenu();

    if (location.pathname === '/') {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth'
      });
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const sectionId = location.hash.substring(1);

      requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: 'smooth'
        });
      });
    }
  }, [location.pathname, location.hash]);

  return (
    <header className="navbar">
      <div className="navbar-container">

        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-symbol">
            <FiFeather />
          </span>

          <span className="brand-content">
            <span className="brand-name">
              mali<span>.pk</span>
            </span>

            <span className="brand-tagline">
              GROW SOMETHING BEAUTIFUL
            </span>
          </span>
        </Link>

        <nav className={`navbar-navigation ${menuOpen ? 'nav-open' : ''}`}>

          <Link to="/" onClick={closeMenu}>
            Home
          </Link>

          <Link to="/find-gardeners" onClick={closeMenu}>
            Find Gardeners
          </Link>

          <a
            href="/#how-it-works"
            onClick={(event) => goToSection(event, 'how-it-works')}
          >
            How It Works
          </a>

          <a
            href="/#about"
            onClick={(event) => goToSection(event, 'about')}
          >
            About Us
          </a>

          <div className="mobile-actions">

            <Link to="/login" className="mobile-login" onClick={closeMenu}>
              Login
            </Link>

            <Link to="/register" className="mobile-join" onClick={closeMenu}>
              Get Started <FiArrowUpRight />
            </Link>

          </div>
        </nav>

        <div className="navbar-right">

          <Link to="/login" className="login-link">
            Log in
          </Link>

          <Link to="/register" className="join-button">
            <span>Get Started</span>
            <FiArrowUpRight />
          </Link>

        </div>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>

      </div>
    </header>
  );
}

export default Navbar;


import { Link } from 'react-router-dom';
import { ShoppingCart, Search, Menu, Leaf } from 'lucide-react';
import { useState } from 'react';
import './MarketplaceNavbar.css';

function MarketplaceNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="market-navbar">
      <div className="market-nav-container">

        <Link to="/" className="market-logo">
          <Leaf size={27} />
          <span>Mali<span>.pk</span></span>
        </Link>

        <nav className={`market-nav-links ${menuOpen ? 'active' : ''}`}>
          <Link to="/marketplace" onClick={() => setMenuOpen(false)}>Home</Link>
          <a href="#products" onClick={() => setMenuOpen(false)}>Plants</a>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About Us</a>
        </nav>

        <div className="market-nav-actions">
          <Link to="/cart" className="market-cart-btn">
            <ShoppingCart size={21} />
            <span>Cart</span>
          </Link>

          <Link to="/login" className="market-login-btn">
            Login
          </Link>

          <button
            className="market-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu size={25} />
          </button>
        </div>

      </div>
    </header>
  );
}

export default MarketplaceNavbar;

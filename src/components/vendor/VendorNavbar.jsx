
import './VendorNavbar.css';

import {
  Menu,
  Bell,
  ChevronDown,
  Search
} from 'lucide-react';

function VendorNavbar({ onMenuClick }) {
  return (
    <header className="vendor-navbar">

      <div className="vendor-navbar-left">
        <button
          className="vendor-menu-toggle"
          onClick={onMenuClick}
        >
          <Menu size={23} />
        </button>

        <div>
          <h2>Welcome Back!</h2>
          <p>Manage your nursery business today.</p>
        </div>
      </div>

      <div className="vendor-navbar-right">

        <div className="vendor-navbar-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search anything..."
          />
        </div>

        <button className="vendor-notification">
          <Bell size={21} />
          <span></span>
        </button>

        <div className="vendor-navbar-profile">
          <div className="vendor-avatar">
            VN
          </div>

          <div className="vendor-profile-info">
            <h4>Vendor Name</h4>
            <span>Nursery Vendor</span>
          </div>

          <ChevronDown size={17} />
        </div>

      </div>

    </header>
  );
}

export default VendorNavbar;


import { FiSearch, FiBell, FiUser, FiChevronDown } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

import './Topbar.css';

function Topbar() {
  const { admin } = useAuth();

  return (
    <header className="admin-topbar">

      <div className="topbar-search">
        <FiSearch />
        <input
          type="text"
          placeholder="Search anything..."
        />
      </div>

      <div className="topbar-right">

        <button
          className="topbar-notification"
          aria-label="Notifications"
        >
          <FiBell />
          <span className="notification-dot"></span>
        </button>

        <div className="topbar-profile">
          <div className="profile-avatar">
            <FiUser />
          </div>

          <div className="profile-info">
            <h4>{admin?.name || 'Super Admin'}</h4>
            <span>Administrator</span>
          </div>

          <FiChevronDown className="profile-arrow" />
        </div>

      </div>

    </header>
  );
}

export default Topbar;

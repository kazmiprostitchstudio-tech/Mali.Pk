
import { FiMenu, FiShield } from 'react-icons/fi';
import { useAuth } from '../../context/authContext';

function Topbar({ onMenuClick }) {
  const { user } = useAuth();

  return (
    <header className="admin-topbar">
      <button className="topbar-menu-button" onClick={onMenuClick} aria-label="Open navigation">
        <FiMenu />
      </button>
      <div className="topbar-context">
        <span className="topbar-context-icon"><FiShield /></span>
        <span>Platform administration</span>
      </div>
      <div className="topbar-profile">
        <div className="profile-avatar">
          {(user?.fullName || 'A').charAt(0).toUpperCase()}
        </div>
        <div className="profile-info">
          <strong>{user?.fullName || 'Administrator'}</strong>
          <span>{user?.email}</span>
        </div>
      </div>
    </header>
  );
}

export default Topbar;

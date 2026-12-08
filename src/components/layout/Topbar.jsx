
import { FiMenu, FiShield } from 'react-icons/fi';
import { useAuth } from '../../context/contextStore';

function Topbar({ onMenuClick }) {
  const { admin } = useAuth();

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
          {(admin?.fullName || 'A').charAt(0).toUpperCase()}
        </div>
        <div className="profile-info">
          <strong>{admin?.fullName || 'Administrator'}</strong>
          <span>{admin?.email}</span>
        </div>
      </div>
    </header>
  );
}

export default Topbar;

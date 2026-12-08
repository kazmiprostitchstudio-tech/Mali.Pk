
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

import {
  FiGrid,
  FiUsers,
  FiUserCheck,
  FiShoppingBag,
  FiActivity,
  FiPackage,
  FiCalendar,
  FiCreditCard,
  FiSettings,
  FiLogOut,
  FiShield
} from 'react-icons/fi';

import './Sidebar.css';

function Sidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <FiGrid /> },
    { name: 'Customers', path: '/customers', icon: <FiUsers /> },
    { name: 'Gardeners', path: '/gardeners', icon: <FiUserCheck /> },
    { name: 'Nursery Vendors', path: '/vendors', icon: <FiShoppingBag /> },
    { name: 'Plant Doctors', path: '/doctors', icon: <FiActivity /> },
    { name: 'Orders', path: '/orders', icon: <FiPackage /> },
    { name: 'Bookings', path: '/bookings', icon: <FiCalendar /> },
    { name: 'Payments', path: '/payments', icon: <FiCreditCard /> },
    { name: 'Settings', path: '/settings', icon: <FiSettings /> }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="admin-sidebar">

      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <FiShield />
        </div>

        <div>
          <h2>Control Center</h2>
          <span>Private Administration</span>
        </div>
      </div>

      <div className="sidebar-menu">
        <p className="sidebar-label">MAIN MENU</p>

        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? 'sidebar-link active' : 'sidebar-link'
            }
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-security">
          <FiShield />
          <div>
            <strong>Secure Panel</strong>
            <span>Restricted Access</span>
          </div>
        </div>

        <button className="sidebar-logout" onClick={handleLogout}>
          <FiLogOut />
          Logout
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;

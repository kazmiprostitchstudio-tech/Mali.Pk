
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/contextStore';

import {
  FiGrid,
  FiUsers,
  FiUserCheck,
  FiShoppingBag,
  FiActivity,
  FiPackage,
  FiCalendar,
  FiCreditCard,
  FiFileText,
  FiMessageSquare,
  FiLogOut,
  FiShield,
  FiX
} from 'react-icons/fi';

const menuItems = [
  { name: 'Overview', path: '/dashboard', icon: <FiGrid /> },
  { name: 'Customers', path: '/manage/users?role=customer', icon: <FiUsers /> },
  { name: 'Gardeners', path: '/manage/users?role=gardener', icon: <FiUserCheck /> },
  { name: 'Nursery vendors', path: '/manage/users?role=nurseryvendor', icon: <FiShoppingBag /> },
  { name: 'Plant doctors', path: '/manage/users?role=plantdoctor', icon: <FiActivity /> },
  { name: 'Applications', path: '/manage/applications', icon: <FiFileText /> },
  { name: 'Verification Center', path: '/verification-center', icon: <FiShield /> },
  { name: 'Products', path: '/manage/products', icon: <FiPackage /> },
  { name: 'Orders', path: '/manage/orders', icon: <FiShoppingBag /> },
  { name: 'Payments', path: '/manage/payments', icon: <FiCreditCard /> },
  { name: 'Bookings', path: '/manage/bookings', icon: <FiCalendar /> },
  { name: 'Complaints', path: '/manage/complaints', icon: <FiShield /> },
  { name: 'Contact inbox', path: '/manage/messages', icon: <FiMessageSquare /> }
];

function Sidebar({ open, onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className={`admin-sidebar ${open ? 'sidebar-open' : ''}`}>

      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <span>m</span>
        </div>

        <div>
          <h2>Mali<span className="brand-accent">.pk</span></h2>
          <span>ADMIN CONTROL CENTER</span>
        </div>
        <button className="sidebar-close" aria-label="Close navigation" onClick={onNavigate}><FiX /></button>
      </div>

      <div className="sidebar-menu">
        <p className="sidebar-label">WORKSPACE</p>

        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            className={() => {
              const isOverview = item.path === '/dashboard';
              const isActive = isOverview
                ? location.pathname === item.path
                : `${location.pathname}${location.search}` === item.path;
              return isActive ? 'sidebar-link active' : 'sidebar-link';
            }}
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
            <strong>Protected workspace</strong>
            <span>Admin role required</span>
          </div>
        </div>

        <button className="sidebar-logout" onClick={handleLogout}>
          <FiLogOut />
          Sign out securely
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;

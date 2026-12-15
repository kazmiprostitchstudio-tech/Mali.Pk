
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authContext';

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
  { name: 'Overview', path: '/admin', icon: <FiGrid /> },
  { name: 'Customers', path: '/admin/manage/users?role=customer', icon: <FiUsers /> },
  { name: 'Gardeners', path: '/admin/manage/users?role=gardener', icon: <FiUserCheck /> },
  { name: 'Nursery vendors', path: '/admin/manage/users?role=nurseryvendor', icon: <FiShoppingBag /> },
  { name: 'Plant doctors', path: '/admin/manage/users?role=plantdoctor', icon: <FiActivity /> },
  { name: 'Applications', path: '/admin/manage/applications', icon: <FiFileText /> },
  { name: 'Verification Center', path: '/admin/verification-center', icon: <FiShield /> },
  { name: 'Products', path: '/admin/manage/products', icon: <FiPackage /> },
  { name: 'Orders', path: '/admin/manage/orders', icon: <FiShoppingBag /> },
  { name: 'Payments', path: '/admin/manage/payments', icon: <FiCreditCard /> },
  { name: 'Bookings', path: '/admin/manage/bookings', icon: <FiCalendar /> },
  { name: 'Complaints', path: '/admin/manage/complaints', icon: <FiShield /> },
  { name: 'Contact inbox', path: '/admin/manage/messages', icon: <FiMessageSquare /> },
  { name: 'Settings', path: '/admin/settings', icon: <FiShield /> },
  { name: 'Activity logs', path: '/admin/activity-logs', icon: <FiActivity /> }
];

function Sidebar({ open, onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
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
              const isOverview = item.path === '/admin';
              const isActive = isOverview
                ? location.pathname === item.path
                : `${location.pathname}${location.search}` === item.path ||
                  (item.path === '/admin/verification-center' && location.pathname.startsWith(item.path));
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

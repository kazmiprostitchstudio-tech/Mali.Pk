
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiUsers,
  FiUserCheck,
  FiShoppingBag,
  FiActivity,
  FiSettings,
  FiLogOut,
  FiSearch,
  FiBell,
  FiTrendingUp,
  FiCalendar,
  FiArrowUpRight,
  FiFeather,
  FiMenu,
  FiX,
  FiClock,
  FiCheckCircle,
  FiMoreHorizontal,
} from 'react-icons/fi';

import { useAuth } from '../../context/AuthContext';
import './AdminDashboard.css';

const stats = [
  {
    title: 'Total Customers',
    number: '1,250',
    change: '+12%',
    icon: <FiUsers />,
    tone: 'green',
    detail: 'Compared to last month',
  },
  {
    title: 'Registered Gardeners',
    number: '320',
    change: '+8%',
    icon: <FiUserCheck />,
    tone: 'blue',
    detail: 'Compared to last month',
  },
  {
    title: 'Nursery Vendors',
    number: '85',
    change: '+5%',
    icon: <FiShoppingBag />,
    tone: 'gold',
    detail: 'Compared to last month',
  },
  {
    title: 'Plant Doctors',
    number: '42',
    change: '+10%',
    icon: <FiActivity />,
    tone: 'purple',
    detail: 'Compared to last month',
  },
];

const activities = [
  {
    name: 'Ali Ahmed',
    email: 'ali.ahmed@example.com',
    action: 'Registered as a new customer',
    time: '10 minutes ago',
    status: 'Customer',
    initials: 'AA',
  },
  {
    name: 'Green Garden Nursery',
    email: 'greengarden@example.com',
    action: 'Submitted a vendor registration',
    time: '35 minutes ago',
    status: 'Pending',
    initials: 'GG',
  },
  {
    name: 'Usman Gardener',
    email: 'usman@example.com',
    action: 'Updated gardener profile',
    time: '1 hour ago',
    status: 'Gardener',
    initials: 'UG',
  },
  {
    name: 'Dr. Hamza',
    email: 'hamza@example.com',
    action: 'Joined as a plant doctor',
    time: '2 hours ago',
    status: 'Doctor',
    initials: 'DH',
  },
  {
    name: 'Sara Malik',
    email: 'sara@example.com',
    action: 'Created a customer account',
    time: '3 hours ago',
    status: 'Customer',
    initials: 'SM',
  },
];

const navigation = [
  { label: 'Overview', icon: <FiGrid />, id: 'overview' },
  { label: 'Users', icon: <FiUsers />, id: 'users' },
  { label: 'Gardeners', icon: <FiUserCheck />, id: 'gardeners' },
  { label: 'Nursery Vendors', icon: <FiShoppingBag />, id: 'vendors' },
  { label: 'Plant Doctors', icon: <FiActivity />, id: 'doctors' },
  { label: 'Activities', icon: <FiCalendar />, id: 'activities' },
];

function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [search, setSearch] = useState('');
  const [activeNav, setActiveNav] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return activities;

    return activities.filter((activity) =>
      `${activity.name} ${activity.email} ${activity.action} ${activity.status}`
        .toLowerCase()
        .includes(query)
    );
  }, [search]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavigation = (id) => {
    setActiveNav(id);
    setSidebarOpen(false);

    const section = document.getElementById(id);
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const firstName = user?.name?.split(' ')[0] || 'Admin';

  return (
    <div className="admin-dashboard">
      {sidebarOpen && (
        <button
          className="admin-mobile-overlay"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <FiFeather />
          </div>

          <div className="admin-brand-name">
            <strong>Mali<span>.pk</span></strong>
            <small>ADMIN PORTAL</small>
          </div>

          <button
            className="admin-close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <FiX />
          </button>
        </div>

        <div className="admin-sidebar-label">WORKSPACE</div>

        <nav className="admin-nav">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`admin-nav-link ${
                activeNav === item.id ? 'active' : ''
              }`}
              onClick={() => handleNavigation(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.id === 'vendors' && (
                <span className="nav-count">3</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-label">PREFERENCES</div>

          <button
            className={`admin-nav-link ${
              activeNav === 'settings' ? 'active' : ''
            }`}
            onClick={() => {
              setActiveNav('settings');
              setSidebarOpen(false);
              document.getElementById('settings')?.scrollIntoView({
                behavior: 'smooth',
              });
            }}
          >
            <FiSettings />
            <span>Settings</span>
          </button>

          <div className="admin-sidebar-profile">
            <div className="sidebar-profile-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="sidebar-profile-info">
              <strong>{user?.name || 'Mali Admin'}</strong>
              <span>Super Administrator</span>
            </div>

            <button
              className="sidebar-logout-icon"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <FiLogOut />
            </button>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-heading-left">
            <button
              className="admin-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <FiMenu />
            </button>

            <div>
              <span className="admin-eyebrow">MANAGEMENT OVERVIEW</span>
              <h1>Dashboard</h1>
            </div>
          </div>

          <div className="admin-top-actions">
            <label className="admin-search">
              <FiSearch />
              <input
                type="search"
                placeholder="Search activities..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span className="search-shortcut">⌘ K</span>
            </label>

            <div className="notification-wrapper">
              <button
                className={`admin-notification-button ${
                  notificationsOpen ? 'selected' : ''
                }`}
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                aria-label="Notifications"
              >
                <FiBell />
                <span className="notification-indicator" />
              </button>

              {notificationsOpen && (
                <div className="notification-popover">
                  <div className="notification-popover-heading">
                    <strong>Notifications</strong>
                    <span>2 new</span>
                  </div>
                  <div className="notification-entry">
                    <span className="notification-entry-icon">
                      <FiUserCheck />
                    </span>
                    <div>
                      <strong>New vendor application</strong>
                      <p>Green Garden Nursery needs review.</p>
                      <small>35 minutes ago</small>
                    </div>
                  </div>
                  <div className="notification-entry">
                    <span className="notification-entry-icon gold">
                      <FiClock />
                    </span>
                    <div>
                      <strong>Pending registrations</strong>
                      <p>Review recently submitted profiles.</p>
                      <small>Today</small>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="admin-top-user">
              <div className="admin-top-avatar">
                {firstName.charAt(0).toUpperCase()}
              </div>
              <div>
                <strong>{user?.name || 'Mali Admin'}</strong>
                <span>Super Admin</span>
              </div>
            </div>
          </div>
        </header>

        <section className="admin-welcome" id="overview">
          <div className="welcome-copy">
            <span className="welcome-kicker">YOUR PLATFORM AT A GLANCE</span>
            <h2>Good to see you, {firstName}.</h2>
            <p>
              Here's what's happening across your Mali.pk ecosystem.
              Keep everything growing smoothly.
            </p>

            <div className="welcome-meta">
              <span><FiCheckCircle /> System overview</span>
              <span><FiCalendar /> Admin workspace</span>
            </div>
          </div>

          <div className="welcome-art">
            <div className="welcome-art-circle circle-one" />
            <div className="welcome-art-circle circle-two" />
            <div className="welcome-art-icon">
              <FiFeather />
            </div>
            <span className="welcome-art-caption">GROW WITH PURPOSE</span>
          </div>
        </section>

        <section className="admin-section" id="users">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">PLATFORM PERFORMANCE</span>
              <h2>Platform Statistics</h2>
              <p>A quick snapshot of your registered community.</p>
            </div>

            <span className="demo-data-label">DEMO DATA</span>
          </div>

          <div className="admin-stats">
            {stats.map((item) => (
              <article className="admin-stat-card" key={item.title}>
                <div className="stat-card-heading">
                  <div className={`stat-icon ${item.tone}`}>
                    {item.icon}
                  </div>
                  <button
                    className="stat-more-button"
                    aria-label={`More about ${item.title}`}
                  >
                    <FiMoreHorizontal />
                  </button>
                </div>

                <p className="stat-title">{item.title}</p>
                <div className="stat-number-row">
                  <h3>{item.number}</h3>
                  <span className="stat-change">
                    <FiTrendingUp /> {item.change}
                  </span>
                </div>
                <span className="stat-detail">{item.detail}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="admin-content-grid">
          <div className="admin-panel activity-panel" id="activities">
            <div className="panel-heading">
              <div>
                <span className="admin-eyebrow">LATEST UPDATES</span>
                <h2>Recent Activities</h2>
                <p>Latest actions across the Mali.pk platform.</p>
              </div>

              <span className="activity-count">
                {filteredActivities.length} records
              </span>
            </div>

            <div className="activity-table-wrap">
              <table className="activity-table">
                <thead>
                  <tr>
                    <th>USER</th>
                    <th>ACTIVITY</th>
                    <th>ROLE / STATUS</th>
                    <th>TIME</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredActivities.length > 0 ? (
                    filteredActivities.map((activity) => (
                      <tr key={activity.email}>
                        <td>
                          <div className="activity-user-cell">
                            <div className="activity-avatar">
                              {activity.initials}
                            </div>
                            <div>
                              <strong>{activity.name}</strong>
                              <span>{activity.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="activity-action-cell">
                          {activity.action}
                        </td>
                        <td>
                          <span
                            className={`activity-status status-${activity.status.toLowerCase()}`}
                          >
                            {activity.status}
                          </span>
                        </td>
                        <td className="activity-time">
                          <FiClock />
                          {activity.time}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="empty-activity">
                        No activities found for "{search}".
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-panel platform-panel">
            <div className="panel-heading">
              <div>
                <span className="admin-eyebrow">COMMUNITY BREAKDOWN</span>
                <h2>Platform Overview</h2>
                <p>Registered service providers.</p>
              </div>
            </div>

            <div className="platform-list">
              <div className="platform-item" id="gardeners">
                <div className="platform-item-icon green">
                  <FiUserCheck />
                </div>
                <div className="platform-item-info">
                  <strong>Gardeners</strong>
                  <span>Professional services</span>
                </div>
                <strong className="platform-number">320</strong>
              </div>

              <div className="platform-item" id="vendors">
                <div className="platform-item-icon gold">
                  <FiShoppingBag />
                </div>
                <div className="platform-item-info">
                  <strong>Nursery Vendors</strong>
                  <span>Plant and nursery shops</span>
                </div>
                <strong className="platform-number">85</strong>
              </div>

              <div className="platform-item" id="doctors">
                <div className="platform-item-icon blue">
                  <FiActivity />
                </div>
                <div className="platform-item-info">
                  <strong>Plant Doctors</strong>
                  <span>Plant care specialists</span>
                </div>
                <strong className="platform-number">42</strong>
              </div>
            </div>

            <div className="platform-insight">
              <div className="insight-icon">
                <FiTrendingUp />
              </div>
              <div>
                <strong>Community growth</strong>
                <p>Your platform has multiple service categories ready to manage.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="admin-panel settings-panel" id="settings">
          <div className="settings-panel-icon">
            <FiSettings />
          </div>
          <div>
            <span className="admin-eyebrow">ADMINISTRATION</span>
            <h2>Workspace Settings</h2>
            <p>
              Account and platform settings will be available here when
              the backend settings module is connected.
            </p>
          </div>
          <span className="settings-coming-soon">Coming soon</span>
        </section>

        <footer className="admin-footer">
          <span>© 2026 Mali.pk. All rights reserved.</span>
          <span>Growing a greener tomorrow.</span>
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;

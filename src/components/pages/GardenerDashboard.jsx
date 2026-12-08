
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiCalendar,
  FiDollarSign,
  FiUser,
  FiSettings,
  FiLogOut,
  FiMapPin,
  FiStar,
  FiCheckCircle,
  FiClock,
  FiArrowUpRight,
  FiMenu,
  FiX,
  FiBell,
  FiTrendingUp,
  FiPhone,
  FiMail,
  FiBriefcase,
  FiMoreHorizontal
} from 'react-icons/fi';

import { useAuth } from '../../context/contextStore';
import './GardenerDashboard.css';

const initialBookings = [
  {
    id: 'BK-1001',
    customer: 'Ali Ahmed',
    service: 'Garden Maintenance',
    date: '05 Dec 2026',
    time: '10:00 AM',
    location: 'DHA, Karachi',
    amount: '2,500',
    status: 'Pending'
  },
  {
    id: 'BK-1002',
    customer: 'Sara Khan',
    service: 'Plant Care',
    date: '06 Dec 2026',
    time: '12:00 PM',
    location: 'Clifton, Karachi',
    amount: '1,500',
    status: 'Confirmed'
  },
  {
    id: 'BK-1003',
    customer: 'Usman Malik',
    service: 'Lawn Maintenance',
    date: '07 Dec 2026',
    time: '03:00 PM',
    location: 'Gulshan, Karachi',
    amount: '3,000',
    status: 'Completed'
  }
];

const services = [
  {
    name: 'Garden Maintenance',
    price: '2,500',
    description: 'Regular garden cleaning, trimming and maintenance.'
  },
  {
    name: 'Plant Care',
    price: '1,500',
    description: 'Plant health checks and general plant care.'
  },
  {
    name: 'Lawn Maintenance',
    price: '3,000',
    description: 'Lawn cleaning, trimming and seasonal maintenance.'
  }
];

function GardenerDashboard() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [available, setAvailable] = useState(true);
  const [activeTab, setActiveTab] = useState('Overview');
  const [bookingList, setBookingList] = useState(initialBookings);

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const gardenerName = user?.name || 'Ahmed Khan';
  const firstName = gardenerName.split(' ')[0];

  const menuItems = [
    { name: 'Overview', icon: <FiGrid /> },
    { name: 'My Bookings', icon: <FiCalendar /> },
    { name: 'My Services', icon: <FiBriefcase /> },
    { name: 'Earnings', icon: <FiDollarSign /> },
    { name: 'My Profile', icon: <FiUser /> }
  ];

  const updateBookingStatus = (id, status) => {
    setBookingList((previous) =>
      previous.map((booking) =>
        booking.id === id ? { ...booking, status } : booking
      )
    );
  };

  const completedBookings = bookingList.filter(
    (booking) => booking.status === 'Completed'
  );

  const pendingBookings = bookingList.filter(
    (booking) => booking.status === 'Pending'
  );

  const totalEarnings = completedBookings.reduce(
    (total, booking) => total + Number(booking.amount.replace(/,/g, '')),
    0
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const changeTab = (tab) => {
    setActiveTab(tab);
    setMenuOpen(false);
  };

  const renderBookingTable = () => (
    <section className="gd-panel">
      <div className="gd-panel-heading">
        <div>
          <span className="gd-eyebrow">BOOKING MANAGEMENT</span>
          <h2>{activeTab === 'Overview' ? 'Recent bookings' : 'All bookings'}</h2>
          <p>Keep track of your customer requests and appointments.</p>
        </div>

        {activeTab === 'Overview' && (
          <button
            className="gd-text-button"
            onClick={() => changeTab('My Bookings')}
          >
            View all <FiArrowUpRight />
          </button>
        )}
      </div>

      <div className="gd-table-wrap">
        <table className="gd-table">
          <thead>
            <tr>
              <th>BOOKING</th>
              <th>CUSTOMER</th>
              <th>SERVICE</th>
              <th>DATE & TIME</th>
              <th>AMOUNT</th>
              <th>STATUS</th>
              {activeTab === 'My Bookings' && <th>ACTION</th>}
            </tr>
          </thead>

          <tbody>
            {bookingList.map((booking) => (
              <tr key={booking.id}>
                <td>
                  <span className="gd-booking-id">{booking.id}</span>
                </td>
                <td>
                  <strong className="gd-customer-name">{booking.customer}</strong>
                  <span className="gd-table-subtext">{booking.location}</span>
                </td>
                <td>{booking.service}</td>
                <td>
                  <strong className="gd-date">{booking.date}</strong>
                  <span className="gd-table-subtext">{booking.time}</span>
                </td>
                <td className="gd-amount">Rs. {booking.amount}</td>
                <td>
                  <span className={`gd-status ${booking.status.toLowerCase()}`}>
                    <span></span>
                    {booking.status}
                  </span>
                </td>

                {activeTab === 'My Bookings' && (
                  <td>
                    {booking.status === 'Pending' && (
                      <div className="gd-actions">
                        <button
                          className="gd-action-accept"
                          onClick={() => updateBookingStatus(booking.id, 'Confirmed')}
                        >
                          Accept
                        </button>
                        <button
                          className="gd-action-reject"
                          onClick={() => updateBookingStatus(booking.id, 'Rejected')}
                        >
                          Reject
                        </button>
                      </div>
                    )}

                    {booking.status === 'Confirmed' && (
                      <button
                        className="gd-action-complete"
                        onClick={() => updateBookingStatus(booking.id, 'Completed')}
                      >
                        Mark complete
                      </button>
                    )}

                    {(booking.status === 'Completed' || booking.status === 'Rejected') && (
                      <span className="gd-no-action">No action needed</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {bookingList.length === 0 && (
        <div className="gd-empty-state">
          <FiCalendar />
          <h3>No bookings yet</h3>
          <p>New customer requests will appear here.</p>
        </div>
      )}
    </section>
  );

  const renderOverview = () => (
    <>
      <section className="gd-welcome">
        <div className="gd-welcome-copy">
          <span className="gd-welcome-label">GARDENER WORKSPACE</span>
          <h2>Good to see you, {firstName}.</h2>
          <p>Your business overview and upcoming work at a glance.</p>
          <div className="gd-welcome-meta">
            <span><FiMapPin /> Karachi, Pakistan</span>
            <span><FiCheckCircle /> Professional account</span>
          </div>
        </div>

        <div className="gd-availability-card">
          <div className="gd-availability-top">
            <span className={`gd-live-dot ${available ? 'online' : 'offline'}`}></span>
            <span>{available ? 'You are online' : 'You are offline'}</span>
          </div>
          <strong>{available ? 'Accepting new bookings' : 'Bookings paused'}</strong>
          <p>
            {available
              ? 'Customers can send you new service requests.'
              : 'Customers cannot send new requests right now.'}
          </p>
          <button
            className={`gd-toggle ${available ? 'active' : ''}`}
            onClick={() => setAvailable(!available)}
            aria-label="Toggle booking availability"
            aria-pressed={available}
          >
            <span></span>
          </button>
        </div>
        <div className="gd-welcome-decoration"></div>
      </section>

      <section className="gd-stats-grid">
        <div className="gd-stat-card">
          <div className="gd-stat-heading">
            <span>Total bookings</span>
            <div className="gd-stat-icon icon-green"><FiCalendar /></div>
          </div>
          <h3>{bookingList.length.toString().padStart(2, '0')}</h3>
          <p><FiTrendingUp /> All customer requests</p>
        </div>

        <div className="gd-stat-card">
          <div className="gd-stat-heading">
            <span>Total earnings</span>
            <div className="gd-stat-icon icon-gold"><FiDollarSign /></div>
          </div>
          <h3>Rs. {totalEarnings.toLocaleString('en-PK')}</h3>
          <p><FiTrendingUp /> Completed demo jobs</p>
        </div>

        <div className="gd-stat-card">
          <div className="gd-stat-heading">
            <span>Completed jobs</span>
            <div className="gd-stat-icon icon-blue"><FiCheckCircle /></div>
          </div>
          <h3>{completedBookings.length.toString().padStart(2, '0')}</h3>
          <p><FiCheckCircle /> Successfully delivered</p>
        </div>

        <div className="gd-stat-card">
          <div className="gd-stat-heading">
            <span>Customer rating</span>
            <div className="gd-stat-icon icon-purple"><FiStar /></div>
          </div>
          <h3>4.9 <small>/ 5</small></h3>
          <p><FiStar /> Based on demo reviews</p>
        </div>
      </section>

      {renderBookingTable()}

      <section className="gd-lower-grid">
        <div className="gd-panel gd-profile-summary">
          <div className="gd-panel-heading">
            <div>
              <span className="gd-eyebrow">YOUR BUSINESS</span>
              <h2>Profile overview</h2>
            </div>
            <div className="gd-heading-icon"><FiUser /></div>
          </div>

          <div className="gd-profile-list">
            <div><FiUser /><span>{gardenerName}</span></div>
            <div><FiMapPin /><span>DHA, Karachi</span></div>
            <div><FiStar /><span>4.9 average rating</span></div>
            <div><FiCheckCircle /><span>Verified professional</span></div>
          </div>

          <button className="gd-secondary-button" onClick={() => changeTab('My Profile')}>
            Manage profile <FiArrowUpRight />
          </button>
        </div>

        <div className="gd-panel">
          <div className="gd-panel-heading">
            <div>
              <span className="gd-eyebrow">UPCOMING WORK</span>
              <h2>Next appointment</h2>
            </div>
            <div className="gd-heading-icon"><FiClock /></div>
          </div>

          <div className="gd-next-appointment">
            <div className="gd-calendar-tile">
              <strong>06</strong>
              <span>DEC</span>
            </div>
            <div>
              <h3>Plant Care Service</h3>
              <p>Sara Khan · Clifton, Karachi</p>
              <span><FiClock /> 12:00 PM</span>
            </div>
          </div>

          <div className="gd-appointment-note">
            <FiCheckCircle /> Booking confirmed with customer
          </div>
        </div>
      </section>
    </>
  );

  const renderServices = () => (
    <section className="gd-section-stack">
      <div className="gd-page-intro">
        <span className="gd-eyebrow">YOUR OFFERINGS</span>
        <h2>My gardening services</h2>
        <p>Manage the services customers can book from your profile.</p>
      </div>

      <div className="gd-services-grid">
        {services.map((service, index) => (
          <article className="gd-service-card" key={service.name}>
            <div className="gd-service-top">
              <div className="gd-service-icon"><FiBriefcase /></div>
              <span className="gd-service-number">0{index + 1}</span>
            </div>
            <h3>{service.name}</h3>
            <p>{service.description}</p>
            <div className="gd-service-price">
              <span>Starting from</span>
              <strong>Rs. {service.price}</strong>
            </div>
            <span className="gd-service-active"><FiCheckCircle /> Active service</span>
          </article>
        ))}
      </div>
    </section>
  );

  const renderEarnings = () => (
    <section className="gd-section-stack">
      <div className="gd-page-intro">
        <span className="gd-eyebrow">PAYMENT OVERVIEW</span>
        <h2>My earnings</h2>
        <p>A summary of your completed work and pending requests.</p>
      </div>

      <div className="gd-earnings-grid">
        <div className="gd-earning-card">
          <span>Total completed earnings</span>
          <h3>Rs. {totalEarnings.toLocaleString('en-PK')}</h3>
          <p>Based on completed demo bookings</p>
        </div>
        <div className="gd-earning-card">
          <span>Completed jobs</span>
          <h3>{completedBookings.length}</h3>
          <p>Successfully delivered services</p>
        </div>
        <div className="gd-earning-card">
          <span>Pending requests</span>
          <h3>{pendingBookings.length}</h3>
          <p>Bookings waiting for your response</p>
        </div>
      </div>

      <div className="gd-panel gd-payment-note">
        <div className="gd-heading-icon"><FiDollarSign /></div>
        <div>
          <h3>Payment information</h3>
          <p>
            These figures are sample data for the frontend demo. Real payment
            records and withdrawals can be connected with the backend later.
          </p>
        </div>
      </div>
    </section>
  );

  const renderProfile = () => (
    <section className="gd-section-stack">
      <div className="gd-page-intro">
        <span className="gd-eyebrow">PERSONAL INFORMATION</span>
        <h2>My gardener profile</h2>
        <p>Your professional information displayed to customers.</p>
      </div>

      <div className="gd-panel gd-profile-card">
        <div className="gd-profile-header">
          <img
            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=180&q=85"
            alt="Gardener profile"
          />
          <div>
            <h3>{gardenerName}</h3>
            <p>Professional Gardener</p>
            <span><FiCheckCircle /> Verified professional</span>
          </div>
        </div>

        <div className="gd-profile-details">
          <div><FiUser /><span><strong>Full name</strong>{gardenerName}</span></div>
          <div><FiMapPin /><span><strong>Location</strong>DHA, Karachi</span></div>
          <div><FiPhone /><span><strong>Phone</strong>Not connected yet</span></div>
          <div><FiMail /><span><strong>Email</strong>{user?.email || 'Not connected yet'}</span></div>
          <div><FiStar /><span><strong>Rating</strong>4.9 out of 5</span></div>
          <div><FiClock /><span><strong>Experience</strong>5 years</span></div>
        </div>

        <div className="gd-profile-notice">
          Profile editing and account information will be connected with the
          gardener authentication system later.
        </div>
      </div>
    </section>
  );

  return (
    <div className="gardener-dashboard">
      <aside className={`gd-sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="gd-brand">
          <span className="gd-brand-mark">m</span>
          <span className="gd-brand-name">mali<span>.pk</span></span>
          <button className="gd-close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <FiX />
          </button>
        </div>

        <div className="gd-sidebar-profile">
          <img
            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=85"
            alt="Gardener"
          />
          <div>
            <strong>{gardenerName}</strong>
            <span>Professional gardener</span>
          </div>
          <span className="gd-profile-online"></span>
        </div>

        <span className="gd-menu-caption">WORKSPACE</span>
        <nav className="gd-navigation">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`gd-nav-item ${activeTab === item.name ? 'active' : ''}`}
              onClick={() => changeTab(item.name)}
            >
              {item.icon}
              <span>{item.name}</span>
              {item.name === 'My Bookings' && pendingBookings.length > 0 && (
                <small>{pendingBookings.length}</small>
              )}
            </button>
          ))}
        </nav>

        <div className="gd-sidebar-bottom">
          <div className="gd-help-card">
            <span>NEED A HAND?</span>
            <strong>We're here to help.</strong>
            <p>Get support with your gardening workspace.</p>
            <span className="gd-help-link">Mali.pk Support <FiArrowUpRight /></span>
          </div>

          <button className="gd-logout-button" onClick={handleLogout}>
            <FiLogOut /> <span>Sign out</span>
          </button>
          <p className="gd-sidebar-copyright">© 2026 Mali.pk</p>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="gd-overlay"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="gd-main">
        <header className="gd-topbar">
          <div className="gd-topbar-left">
            <button className="gd-menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <FiMenu />
            </button>
            <div>
              <span className="gd-topbar-kicker">GARDENER PORTAL</span>
              <h1>{activeTab}</h1>
            </div>
          </div>

          <div className="gd-topbar-right">
            <div className="gd-date-label">MALI.PK <span>/</span> WORKSPACE</div>
            <button className="gd-notification-button" aria-label="Notifications">
              <FiBell />
              <span></span>
            </button>
            <div className="gd-topbar-divider"></div>
            <div className="gd-topbar-user">
              <img
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=85"
                alt="Gardener"
              />
              <div>
                <strong>{gardenerName}</strong>
                <span>Gardener account</span>
              </div>
              <FiMoreHorizontal className="gd-user-more" />
            </div>
          </div>
        </header>

        <div className="gd-content">
          {activeTab === 'Overview' && renderOverview()}
          {activeTab === 'My Bookings' && renderBookingTable()}
          {activeTab === 'My Services' && renderServices()}
          {activeTab === 'Earnings' && renderEarnings()}
          {activeTab === 'My Profile' && renderProfile()}

          <footer className="gd-footer">
            <span>© 2026 Mali.pk. All rights reserved.</span>
            <span>Growing better gardens, together.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default GardenerDashboard;

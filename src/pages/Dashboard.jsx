import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiActivity,
  FiArrowUpRight,
  FiCalendar,
  FiCheckCircle,
  FiDollarSign,
  FiFileText,
  FiPackage,
  FiRefreshCw,
  FiShoppingBag,
  FiUsers
} from 'react-icons/fi';
import { api } from '../services/api';

const cards = [
  { key: 'users', label: 'Platform accounts', icon: <FiUsers />, tone: 'green', href: '/manage/users' },
  { key: 'products', label: 'Live products', icon: <FiPackage />, tone: 'blue', href: '/manage/products' },
  { key: 'orders', label: 'Marketplace orders', icon: <FiShoppingBag />, tone: 'amber', href: '/manage/orders' },
  { key: 'bookings', label: 'Service bookings', icon: <FiCalendar />, tone: 'violet', href: '/manage/bookings' }
];

function Dashboard() {
  const [loadResult, setLoadResult] = useState({ key: -1, overview: null, error: '' });
  const [refreshKey, setRefreshKey] = useState(0);
  const loading = loadResult.key !== refreshKey;
  const overview = loading ? null : loadResult.overview;
  const error = loading ? '' : loadResult.error;

  useEffect(() => {
    let active = true;
    api('/admin/overview')
      .then((data) => {
        if (active) setLoadResult({ key: refreshKey, overview: data, error: '' });
      })
      .catch((loadError) => {
        if (active) setLoadResult({ key: refreshKey, overview: null, error: loadError.message });
      });
    return () => { active = false; };
  }, [refreshKey]);

  const formatNumber = (value) => loading ? '—' : Number(value || 0).toLocaleString();
  const providerCounts = overview?.roleBreakdown || {};
  const recentOrders = overview?.recentOrders || [];

  return (
    <section className="dashboard-content">
      <div className="page-heading dashboard-heading">
        <div>
          <p className="eyebrow">MALI.PK / PLATFORM HEALTH</p>
          <h1>Good to see you.</h1>
          <p>Live operations overview. Figures come directly from your platform database.</p>
        </div>
        <button className="quiet-button" onClick={() => setRefreshKey((key) => key + 1)} disabled={loading}>
          <FiRefreshCw className={loading ? 'spinning' : ''} /> Refresh data
        </button>
      </div>

      {error && <div className="notice error-notice" role="alert">{error}</div>}

      <div className="dashboard-stats">
        {cards.map((card) => (
          <Link className="stat-card" to={card.href} key={card.key}>
            <div className="stat-card-top">
              <span className={`stat-icon ${card.tone}`}>{card.icon}</span>
              <FiArrowUpRight className="stat-arrow" />
            </div>
            <p>{card.label}</p>
            <h2>{formatNumber(overview?.[card.key])}</h2>
          </Link>
        ))}
      </div>

      <div className="dashboard-stats secondary-stats">
        <Metric label="Active accounts" value={formatNumber(overview?.activeUsers)} icon={<FiCheckCircle />} />
        <Metric label="Applications to review" value={formatNumber(overview?.pendingApplications)} icon={<FiFileText />} href="/manage/applications" />
        <Metric label="Open complaints" value={formatNumber(overview?.complaints)} icon={<FiActivity />} href="/manage/complaints" />
        <Metric label="New contact messages" value={formatNumber(overview?.contactMessages)} icon={<FiActivity />} href="/manage/messages" />
        <Metric label="Payments awaiting review" value={formatNumber(overview?.pendingPayments)} icon={<FiDollarSign />} href="/manage/payments" />
        <Metric label="Verified payments" value={formatNumber(overview?.paidPayments)} icon={<FiCheckCircle />} href="/manage/payments" />
      </div>

      <div className="dashboard-bottom">
        <section className="dashboard-panel">
          <div className="panel-title-row">
            <div><h2>Recent orders</h2><p>Latest activity from the marketplace</p></div>
            <Link to="/manage/orders" className="text-link">View all <FiArrowUpRight /></Link>
          </div>
          {loading ? <div className="inline-loading">Loading recent orders…</div> : recentOrders.length === 0 ? (
            <div className="empty-dashboard">No orders have been placed yet.</div>
          ) : (
            <div className="recent-order-list">
              {recentOrders.map((order) => (
                <div className="recent-order" key={order._id}>
                  <span className="order-mark"><FiShoppingBag /></span>
                  <div className="recent-order-info">
                    <strong>{order.customer?.fullName || 'Customer'} <span>· #{String(order._id).slice(-6).toUpperCase()}</span></strong>
                    <small>{new Date(order.createdAt).toLocaleDateString()} · {order.items?.length || 0} items</small>
                  </div>
                  <div className="recent-order-end">
                    <strong>Rs. {Number(order.total || 0).toLocaleString()}</strong>
                    <span className={`status-badge status-${order.status}`}>{order.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel operations-panel">
          <div className="panel-title-row">
            <div><h2>Platform snapshot</h2><p>Real-time account and fulfilment data</p></div>
            <span className="live-indicator"><i /> LIVE</span>
          </div>
          <div className="snapshot-row"><span>Gardeners</span><strong>{formatNumber(providerCounts.gardener)}</strong></div>
          <div className="snapshot-row"><span>Nursery vendors</span><strong>{formatNumber(providerCounts.nurseryvendor)}</strong></div>
          <div className="snapshot-row"><span>Plant doctors</span><strong>{formatNumber(providerCounts.plantdoctor)}</strong></div>
          <div className="snapshot-row"><span>Hidden products</span><strong>{formatNumber((overview?.allProducts || 0) - (overview?.products || 0))}</strong></div>
          <div className="snapshot-highlight">
            <span className="snapshot-money"><FiDollarSign /></span>
            <div><small>Fulfilled order value</small><strong>Rs. {Number(overview?.fulfilledSales || 0).toLocaleString()}</strong></div>
            <span className="snapshot-caption">Delivered orders</span>
          </div>
        </section>
      </div>

      <p className="dashboard-footer">Mali.pk Control Center · Secure administration</p>
    </section>
  );
}

function Metric({ label, value, icon, href }) {
  const content = <><span className="metric-icon">{icon}</span><span className="metric-copy"><small>{label}</small><strong>{value}</strong></span></>;
  return href ? <Link to={href} className="metric-card">{content}<FiArrowUpRight className="metric-arrow" /></Link> : <div className="metric-card">{content}</div>;
}

export default Dashboard;

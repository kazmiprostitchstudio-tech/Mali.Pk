
import {
  FiUsers,
  FiUserCheck,
  FiShoppingBag,
  FiActivity,
  FiDollarSign,
  FiCalendar,
  FiPackage,
  FiArrowUpRight
} from 'react-icons/fi';

import './Dashboard.css';

function Dashboard() {
  const stats = [
    {
      title: 'Total Customers',
      value: '1,250',
      icon: <FiUsers />,
      color: 'blue'
    },
    {
      title: 'Gardeners',
      value: '185',
      icon: <FiUserCheck />,
      color: 'green'
    },
    {
      title: 'Nursery Vendors',
      value: '76',
      icon: <FiShoppingBag />,
      color: 'purple'
    },
    {
      title: 'Plant Doctors',
      value: '42',
      icon: <FiActivity />,
      color: 'orange'
    },
    {
      title: 'Total Orders',
      value: '890',
      icon: <FiPackage />,
      color: 'pink'
    },
    {
      title: 'Total Bookings',
      value: '324',
      icon: <FiCalendar />,
      color: 'cyan'
    }
  ];

  return (
    <div className="dashboard-content">

      <div className="dashboard-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Monitor and manage your platform activities.</p>
        </div>

        <span className="dashboard-date">
          Super Admin Panel
        </span>
      </div>

      <div className="dashboard-stats">

        {stats.map((item, index) => (
          <div className="stat-card" key={index}>

            <div className="stat-card-top">
              <div className={`stat-icon ${item.color}`}>
                {item.icon}
              </div>

              <FiArrowUpRight className="stat-arrow" />
            </div>

            <p>{item.title}</p>
            <h2>{item.value}</h2>

          </div>
        ))}

      </div>

      <div className="dashboard-bottom">

        <div className="dashboard-panel">
          <h3>Platform Overview</h3>

          <p>
            Welcome to your central administration dashboard.
          </p>

          <div className="overview-item">
            <span>Customer Management</span>
            <strong>Active</strong>
          </div>

          <div className="overview-item">
            <span>Provider Management</span>
            <strong>Active</strong>
          </div>

          <div className="overview-item">
            <span>Marketplace Management</span>
            <strong>Active</strong>
          </div>
        </div>

        <div className="dashboard-panel">
          <h3>Financial Overview</h3>

          <div className="financial-icon">
            <FiDollarSign />
          </div>

          <h2>Rs. 0</h2>

          <p>
            Revenue will appear after backend integration.
          </p>
        </div>

      </div>

      <p className="dashboard-footer">
        Mali.pk Control Center © 2026
      </p>

    </div>
  );
}

export default Dashboard;

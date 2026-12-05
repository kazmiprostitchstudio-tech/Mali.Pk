
import './VendorSidebar.css';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Boxes,
  ChartNoAxesCombined,
  UserRound,
  Leaf,
  X
} from 'lucide-react';

const menuItems = [
  {
    title: 'Dashboard',
    path: '/vendor/dashboard',
    icon: LayoutDashboard
  },
  {
    title: 'My Products',
    path: '/vendor/products',
    icon: Package
  },
  {
    title: 'Orders',
    path: '/vendor/orders',
    icon: ShoppingBag
  },
  {
    title: 'Inventory',
    path: '/vendor/inventory',
    icon: Boxes
  },
  {
    title: 'Sales Overview',
    path: '/vendor/sales',
    icon: ChartNoAxesCombined
  },
  {
    title: 'My Profile',
    path: '/vendor/profile',
    icon: UserRound
  }
];

function VendorSidebar({ isOpen, closeSidebar }) {
  return (
    <>
      {isOpen && (
        <div
          className="vendor-sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      <aside className={`vendor-sidebar ${isOpen ? 'open' : ''}`}>

        <div className="vendor-sidebar-logo">
          <div className="vendor-logo-icon">
            <Leaf size={25} />
          </div>

          <div>
            <h2>Mali.pk</h2>
            <span>Vendor Panel</span>
          </div>

          <button
            className="vendor-close-btn"
            onClick={closeSidebar}
          >
            <X size={21} />
          </button>
        </div>

        <div className="vendor-sidebar-label">
          MAIN MENU
        </div>

        <nav className="vendor-sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/vendor/dashboard'}
                className={({ isActive }) =>
                  `vendor-menu-link ${isActive ? 'active' : ''}`
                }
                onClick={closeSidebar}
              >
                <Icon size={20} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="vendor-sidebar-bottom">
          <div className="vendor-sidebar-tip">
            <Leaf size={23} />

            <h4>Grow Your Business</h4>

            <p>
              Manage your nursery and reach more customers
              with Mali.pk.
            </p>
          </div>

          <div className="vendor-sidebar-footer">
            © 2026 Mali.pk
          </div>
        </div>

      </aside>
    </>
  );
}

export default VendorSidebar;

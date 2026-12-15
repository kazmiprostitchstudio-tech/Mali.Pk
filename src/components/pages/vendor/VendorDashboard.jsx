
import { useCallback, useEffect, useState } from 'react';
import VendorLayout from '../../vendor/VendorLayout';
import { api } from '../../../services/api';
import UniversalMasterCatalogModal from './UniversalMasterCatalogModal';
import './VendorDashboard.css';

import {
  Package,
  ShoppingBag,
  Wallet,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Leaf,
  AlertTriangle
} from 'lucide-react';

const stats = [
  {
    title: 'Total Products',
    value: '128',
    change: '+12%',
    icon: Package,
    color: 'green'
  },
  {
    title: 'Total Orders',
    value: '356',
    change: '+8.5%',
    icon: ShoppingBag,
    color: 'blue'
  },
  {
    title: 'Total Revenue',
    value: 'Rs. 85,400',
    change: '+18%',
    icon: Wallet,
    color: 'orange'
  },
  {
    title: 'Pending Orders',
    value: '24',
    change: '-4%',
    icon: Clock,
    color: 'purple'
  }
];

const orders = [
  {
    id: '#ML1024',
    customer: 'Ahmed Khan',
    product: 'Snake Plant',
    date: '05 Dec 2026',
    amount: 'Rs. 2,500',
    status: 'Pending'
  },
  {
    id: '#ML1023',
    customer: 'Sara Ahmed',
    product: 'Peace Lily',
    date: '04 Dec 2026',
    amount: 'Rs. 3,200',
    status: 'Completed'
  },
  {
    id: '#ML1022',
    customer: 'Ali Raza',
    product: 'Monstera Plant',
    date: '04 Dec 2026',
    amount: 'Rs. 4,500',
    status: 'Processing'
  },
  {
    id: '#ML1021',
    customer: 'Fatima Noor',
    product: 'Rose Plant',
    date: '03 Dec 2026',
    amount: 'Rs. 1,800',
    status: 'Completed'
  },
  {
    id: '#ML1020',
    customer: 'Usman Malik',
    product: 'Aloe Vera',
    date: '03 Dec 2026',
    amount: 'Rs. 1,200',
    status: 'Pending'
  }
];

const salesData = [
  { day: 'Mon', value: 45 },
  { day: 'Tue', value: 65 },
  { day: 'Wed', value: 40 },
  { day: 'Thu', value: 80 },
  { day: 'Fri', value: 55 },
  { day: 'Sat', value: 95 },
  { day: 'Sun', value: 70 }
];

function VendorDashboard() {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [showCatalog, setShowCatalog] = useState(false);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError('');
    try {
      const result = await api('/products/mine');
      setProducts(Array.isArray(result?.items) ? result.items : []);
    } catch (error) {
      setProductsError(error.message || 'Unable to load your product inventory.');
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    api('/products/mine', { signal: controller.signal })
      .then((result) => {
        if (active) setProducts(Array.isArray(result?.items) ? result.items : []);
      })
      .catch((error) => {
        if (active && !controller.signal.aborted) {
          setProductsError(error.message || 'Unable to load your product inventory.');
        }
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const lowStockProducts = products.filter((product) => Number(product.stock) <= 5);

  return (
    <VendorLayout>

      <div className="vendor-dashboard">

        {/* Page Heading */}
        <div className="vendor-page-heading">
          <div>
            <h1>Dashboard Overview</h1>
            <p>Here's what's happening with your nursery business.</p>
          </div>

          <div className="vendor-heading-date">
            <Leaf size={17} />
            <span>December 2026</span>
          </div>
        </div>

        {/* Statistics */}
        <div className="vendor-stats-grid">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div className="vendor-stat-card" key={item.title}>

                <div className={`vendor-stat-icon ${item.color}`}>
                  <Icon size={23} />
                </div>

                <div className="vendor-stat-info">
                  <p>{item.title}</p>
                  <h2>{item.title === 'Total Products' ? products.length : item.value}</h2>

                  <span className="vendor-stat-change">
                    {item.change.startsWith('+') ? (
                      <ArrowUpRight size={15} />
                    ) : (
                      <ArrowDownRight size={15} />
                    )}
                    {item.change} <small>vs last month</small>
                  </span>
                </div>

              </div>
            );
          })}

        </div>

        {/* Sales and Quick Actions */}
        <div className="vendor-dashboard-middle">

          <div className="vendor-dashboard-card vendor-sales-card">

            <div className="vendor-card-heading">
              <div>
                <h3>Sales Overview</h3>
                <p>Your weekly sales performance</p>
              </div>

              <select defaultValue="This Week">
                <option>This Week</option>
                <option>This Month</option>
                <option>This Year</option>
              </select>
            </div>

            <div className="vendor-sales-total">
              <h2>Rs. 32,450</h2>
              <span>+15.8% this week</span>
            </div>

            <div className="vendor-chart">

              <div className="vendor-chart-labels">
                <span>10k</span>
                <span>7.5k</span>
                <span>5k</span>
                <span>2.5k</span>
                <span>0</span>
              </div>

              <div className="vendor-chart-area">

                <div className="vendor-chart-lines">
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

                <div className="vendor-chart-bars">
                  {salesData.map((item) => (
                    <div className="vendor-chart-column" key={item.day}>
                      <div
                        className="vendor-chart-bar"
                        style={{ height: `${item.value}%` }}
                        title={`${item.value}%`}
                      ></div>
                      <span>{item.day}</span>
                    </div>
                  ))}
                </div>

              </div>

            </div>

          </div>

          <div className="vendor-dashboard-card vendor-quick-card">

            <div className="vendor-card-heading">
              <div>
                <h3>Quick Actions</h3>
                <p>Manage your store easily</p>
              </div>
            </div>

            <div className="vendor-quick-actions">

              <button
                onClick={() => window.location.href = '/vendor/products'}
              >
                <span className="quick-icon green">
                  <Plus size={21} />
                </span>
                <span>
                  <strong>Add Product</strong>
                  <small>Add a new nursery product</small>
                </span>
              </button>

              <button type="button" onClick={() => setShowCatalog(true)}>
                <span className="quick-icon green">
                  <Package size={21} />
                </span>
                <span>
                  <strong>Add from Master Catalog</strong>
                  <small>Choose a ready-to-list product</small>
                </span>
              </button>

              <button
                onClick={() => window.location.href = '/vendor/orders'}
              >
                <span className="quick-icon orange">
                  <ShoppingBag size={21} />
                </span>
                <span>
                  <strong>Manage Orders</strong>
                  <small>View customer orders</small>
                </span>
              </button>

              <button
                onClick={() => window.location.href = '/vendor/inventory'}
              >
                <span className="quick-icon blue">
                  <Package size={21} />
                </span>
                <span>
                  <strong>Manage Stock</strong>
                  <small>Check product inventory</small>
                </span>
              </button>

            </div>

          </div>

        </div>

        {/* Recent Orders */}
        <div className="vendor-dashboard-card vendor-orders-card">

          <div className="vendor-card-heading">
            <div>
              <h3>Recent Orders</h3>
              <p>Latest customer orders from your store</p>
            </div>

            <a href="/vendor/orders">
              View All <ArrowUpRight size={16} />
            </a>
          </div>

          <div className="vendor-table-wrapper">
            <table className="vendor-orders-table">

              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="vendor-order-id">{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.product}</td>
                    <td>{order.date}</td>
                    <td className="vendor-order-amount">
                      {order.amount}
                    </td>
                    <td>
                      <span className={`vendor-order-status ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        </div>

        {/* Low Stock */}
        <div className="vendor-dashboard-card vendor-stock-card">

          <div className="vendor-card-heading">
            <div>
              <h3>Low Stock Products</h3>
              <p>Products that need restocking</p>
            </div>

            <a href="/vendor/inventory">
              View Inventory <ArrowUpRight size={16} />
            </a>
          </div>

          <div className="vendor-stock-list">

            {productsError && <p className="vendor-products-error" role="alert">{productsError}</p>}

            {lowStockProducts.map((product) => (
              <div className="vendor-stock-item" key={product._id}>

                <div className="vendor-stock-product">
                  <div className="vendor-stock-icon">
                    <Leaf size={20} />
                  </div>

                  <div>
                    <h4>{product.name}</h4>
                    <span>{product.category}</span>
                  </div>
                </div>

                <div className="vendor-stock-count">
                  <AlertTriangle size={16} />
                  <strong>{product.stock} left</strong>
                </div>

              </div>
            ))}

            {productsLoading && <p className="vendor-products-empty">Loading product inventory…</p>}
            {!productsLoading && !productsError && lowStockProducts.length === 0 && (
              <p className="vendor-products-empty">No low-stock products to show.</p>
            )}

          </div>

        </div>

      </div>

      {showCatalog && (
        <UniversalMasterCatalogModal
          onClose={() => setShowCatalog(false)}
          onAdded={loadProducts}
        />
      )}

    </VendorLayout>
  );
}

export default VendorDashboard;

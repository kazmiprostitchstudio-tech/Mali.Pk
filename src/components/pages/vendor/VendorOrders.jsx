
import { useState } from 'react';
import {
  Search,
  ShoppingBag,
  Clock,
  CheckCircle,
  XCircle,
  Truck
} from 'lucide-react';

import VendorLayout from '../../vendor/VendorLayout';
import './VendorOrders.css';

const initialOrders = [
  {
    id: 'ORD-1001',
    customer: 'Ali Ahmed',
    product: 'Snake Plant',
    quantity: 2,
    date: '03 Dec 2026',
    amount: 2400,
    status: 'Pending'
  },
  {
    id: 'ORD-1002',
    customer: 'Sara Khan',
    product: 'Peace Lily',
    quantity: 1,
    date: '03 Dec 2026',
    amount: 1800,
    status: 'Processing'
  },
  {
    id: 'ORD-1003',
    customer: 'Usman Tariq',
    product: 'Monstera Plant',
    quantity: 1,
    date: '02 Dec 2026',
    amount: 3500,
    status: 'Completed'
  },
  {
    id: 'ORD-1004',
    customer: 'Ayesha Malik',
    product: 'Rose Plant',
    quantity: 3,
    date: '02 Dec 2026',
    amount: 2100,
    status: 'Pending'
  },
  {
    id: 'ORD-1005',
    customer: 'Hamza Ali',
    product: 'Aloe Vera',
    quantity: 2,
    date: '01 Dec 2026',
    amount: 1600,
    status: 'Rejected'
  }
];

function VendorOrders() {
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const updateStatus = (id, newStatus) => {
    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === id
          ? { ...order, status: newStatus }
          : order
      )
    );
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.customer.toLowerCase().includes(search.toLowerCase()) ||
      order.product.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All' || order.status === filter;

    return matchesSearch && matchesFilter;
  });

  const pendingCount = orders.filter(
    (order) => order.status === 'Pending'
  ).length;

  const processingCount = orders.filter(
    (order) => order.status === 'Processing'
  ).length;

  const completedCount = orders.filter(
    (order) => order.status === 'Completed'
  ).length;

  return (
    <VendorLayout>
      <div className="vendor-orders-page">

        <div className="vendor-orders-heading">
          <div>
            <span className="vendor-orders-label">ORDER MANAGEMENT</span>
            <h1>Customer Orders</h1>
            <p>Manage and track your nursery orders.</p>
          </div>
        </div>

        <div className="vendor-order-stats">

          <div className="vendor-order-stat">
            <div className="vendor-order-stat-icon purple">
              <ShoppingBag size={21} />
            </div>
            <div>
              <p>Total Orders</p>
              <h2>{orders.length}</h2>
            </div>
          </div>

          <div className="vendor-order-stat">
            <div className="vendor-order-stat-icon orange">
              <Clock size={21} />
            </div>
            <div>
              <p>Pending Orders</p>
              <h2>{pendingCount}</h2>
            </div>
          </div>

          <div className="vendor-order-stat">
            <div className="vendor-order-stat-icon blue">
              <Truck size={21} />
            </div>
            <div>
              <p>Processing</p>
              <h2>{processingCount}</h2>
            </div>
          </div>

          <div className="vendor-order-stat">
            <div className="vendor-order-stat-icon green">
              <CheckCircle size={21} />
            </div>
            <div>
              <p>Completed</p>
              <h2>{completedCount}</h2>
            </div>
          </div>

        </div>

        <div className="vendor-orders-container">

          <div className="vendor-orders-toolbar">
            <div>
              <h2>All Orders</h2>
              <p>View and manage customer purchases</p>
            </div>

            <div className="vendor-orders-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search orders..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="vendor-order-filters">
            {['All', 'Pending', 'Processing', 'Completed', 'Rejected'].map(
              (status) => (
                <button
                  key={status}
                  className={filter === status ? 'active' : ''}
                  onClick={() => setFilter(status)}
                >
                  {status}
                </button>
              )
            )}
          </div>

          <div className="vendor-orders-table-wrapper">
            <table className="vendor-orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="vendor-order-id">{order.id}</td>
                    <td>{order.customer}</td>
                    <td>
                      <div className="vendor-order-product">
                        {order.product}
                        <small>Qty: {order.quantity}</small>
                      </div>
                    </td>
                    <td>{order.date}</td>
                    <td className="vendor-order-amount">
                      Rs. {order.amount.toLocaleString('en-PK')}
                    </td>
                    <td>
                      <span
                        className={`vendor-order-status ${order.status.toLowerCase()}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <div className="vendor-order-actions">
                        {order.status === 'Pending' && (
                          <>
                            <button
                              className="vendor-accept-btn"
                              onClick={() =>
                                updateStatus(order.id, 'Processing')
                              }
                            >
                              Accept
                            </button>

                            <button
                              className="vendor-reject-btn"
                              onClick={() =>
                                updateStatus(order.id, 'Rejected')
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {order.status === 'Processing' && (
                          <button
                            className="vendor-complete-btn"
                            onClick={() =>
                              updateStatus(order.id, 'Completed')
                            }
                          >
                            Complete
                          </button>
                        )}

                        {order.status === 'Completed' && (
                          <span className="vendor-action-done">
                            <CheckCircle size={15} /> Done
                          </span>
                        )}

                        {order.status === 'Rejected' && (
                          <span className="vendor-action-rejected">
                            <XCircle size={15} /> Rejected
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan="7" className="vendor-orders-empty">
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>

      </div>
    </VendorLayout>
  );
}

export default VendorOrders;

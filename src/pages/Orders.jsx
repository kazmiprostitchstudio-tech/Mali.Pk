
import { useState } from 'react';
import {
  FiSearch,
  FiPackage
} from 'react-icons/fi';

import './Orders.css';

function Orders() {
  const [search, setSearch] = useState('');

  const [orders, setOrders] = useState([
    {
      id: 'ML-1001',
      customer: 'Ali Ahmed',
      product: 'Indoor Money Plant',
      amount: 'Rs. 1,200',
      status: 'Pending'
    },
    {
      id: 'ML-1002',
      customer: 'Sara Malik',
      product: 'Garden Soil Pack',
      amount: 'Rs. 850',
      status: 'Processing'
    },
    {
      id: 'ML-1003',
      customer: 'Usman Khan',
      product: 'Ceramic Plant Pot',
      amount: 'Rs. 2,000',
      status: 'Delivered'
    },
    {
      id: 'ML-1004',
      customer: 'Ayesha Noor',
      product: 'Organic Fertilizer',
      amount: 'Rs. 650',
      status: 'Cancelled'
    },
    {
      id: 'ML-1005',
      customer: 'Ahmed Raza',
      product: 'Rose Plant',
      amount: 'Rs. 1,500',
      status: 'Pending'
    }
  ]);

  const updateOrderStatus = (id, status) => {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );
  };

  const filteredOrders = orders.filter((order) =>
    `${order.id} ${order.customer} ${order.product}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="orders-page">

      <div className="orders-heading">
        <div>
          <h1>Orders Management</h1>
          <p>Monitor and manage customer marketplace orders.</p>
        </div>

        <div className="orders-total">
          Total Orders: {orders.length}
        </div>
      </div>

      <div className="orders-search">
        <FiSearch />
        <input
          type="text"
          placeholder="Search order ID, customer or product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="orders-table-wrapper">
        <table className="orders-table">

          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id}>

                <td>
                  <div className="order-id">
                    <FiPackage />
                    {order.id}
                  </div>
                </td>

                <td>{order.customer}</td>

                <td>{order.product}</td>

                <td className="order-amount">
                  {order.amount}
                </td>

                <td>
                  <span className={`order-status ${order.status.toLowerCase()}`}>
                    {order.status}
                  </span>
                </td>

                <td>
                  <select
                    className="order-status-select"
                    value={order.status}
                    onChange={(e) =>
                      updateOrderStatus(order.id, e.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>

              </tr>
            ))}

            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan="6" className="orders-empty">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
}

export default Orders;


import { useState } from 'react';
import {
  FiSearch,
  FiCreditCard
} from 'react-icons/fi';

import './Payments.css';

function Payments() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [payments] = useState([
    {
      id: 'PAY-1001',
      customer: 'Ali Ahmed',
      order: 'ML-1001',
      method: 'Cash on Delivery',
      amount: 'Rs. 1,200',
      date: '2026-12-05',
      status: 'Paid'
    },
    {
      id: 'PAY-1002',
      customer: 'Sara Malik',
      order: 'ML-1002',
      method: 'Bank Transfer',
      amount: 'Rs. 850',
      date: '2026-12-05',
      status: 'Pending'
    },
    {
      id: 'PAY-1003',
      customer: 'Usman Khan',
      order: 'ML-1003',
      method: 'Card Payment',
      amount: 'Rs. 2,000',
      date: '2026-12-06',
      status: 'Paid'
    },
    {
      id: 'PAY-1004',
      customer: 'Ayesha Noor',
      order: 'ML-1004',
      method: 'Online Payment',
      amount: 'Rs. 650',
      date: '2026-12-06',
      status: 'Failed'
    },
    {
      id: 'PAY-1005',
      customer: 'Ahmed Raza',
      order: 'ML-1005',
      method: 'Cash on Delivery',
      amount: 'Rs. 1,500',
      date: '2026-12-07',
      status: 'Pending'
    }
  ]);

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      `${payment.id} ${payment.customer} ${payment.order}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'All' || payment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="payments-page">

      <div className="payments-heading">
        <div>
          <h1>Payments Management</h1>
          <p>Monitor customer transactions and payment records.</p>
        </div>

        <div className="payments-total">
          Total Records: {payments.length}
        </div>
      </div>

      <div className="payments-toolbar">

        <div className="payments-search">
          <FiSearch />
          <input
            type="text"
            placeholder="Search payment or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="payment-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Payments</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
        </select>

      </div>

      <div className="payments-table-wrapper">
        <table className="payments-table">

          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Customer</th>
              <th>Order ID</th>
              <th>Payment Method</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredPayments.map((payment) => (
              <tr key={payment.id}>

                <td>
                  <div className="payment-id">
                    <FiCreditCard />
                    {payment.id}
                  </div>
                </td>

                <td>{payment.customer}</td>

                <td>{payment.order}</td>

                <td>{payment.method}</td>

                <td className="payment-amount">
                  {payment.amount}
                </td>

                <td>{payment.date}</td>

                <td>
                  <span className={`payment-status ${payment.status.toLowerCase()}`}>
                    {payment.status}
                  </span>
                </td>

              </tr>
            ))}

            {filteredPayments.length === 0 && (
              <tr>
                <td colSpan="7" className="payments-empty">
                  No payment records found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
}

export default Payments;

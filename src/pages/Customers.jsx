
import { useState } from 'react';
import {
  FiSearch,
  FiUser,
  FiLock,
  FiUnlock
} from 'react-icons/fi';

import './Customers.css';

function Customers() {
  const [search, setSearch] = useState('');

  const [customers, setCustomers] = useState([
    { id: 1, name: 'Ali Ahmed', email: 'ali@gmail.com', status: 'Active' },
    { id: 2, name: 'Ahmed Khan', email: 'ahmed@gmail.com', status: 'Active' },
    { id: 3, name: 'Sara Malik', email: 'sara@gmail.com', status: 'Frozen' },
    { id: 4, name: 'Usman Tariq', email: 'usman@gmail.com', status: 'Active' },
    { id: 5, name: 'Ayesha Noor', email: 'ayesha@gmail.com', status: 'Active' }
  ]);

  const toggleStatus = (id) => {
    setCustomers((previous) =>
      previous.map((customer) =>
        customer.id === id
          ? {
              ...customer,
              status: customer.status === 'Active' ? 'Frozen' : 'Active'
            }
          : customer
      )
    );
  };

  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="customers-page">

      <div className="customers-heading">
        <div>
          <h1>Customers Management</h1>
          <p>View and manage registered customers.</p>
        </div>

        <div className="customers-total">
          Total Customers: {customers.length}
        </div>
      </div>

      <div className="customers-toolbar">
        <div className="customers-search">
          <FiSearch />
          <input
            type="text"
            placeholder="Search customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="customers-table-wrapper">
        <table className="customers-table">

          <thead>
            <tr>
              <th>Customer</th>
              <th>Email Address</th>
              <th>Status</th>
              <th>Account Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredCustomers.map((customer) => (
              <tr key={customer.id}>
                <td>
                  <div className="customer-name">
                    <div className="customer-avatar">
                      <FiUser />
                    </div>
                    {customer.name}
                  </div>
                </td>

                <td>{customer.email}</td>

                <td>
                  <span className={`customer-status ${customer.status.toLowerCase()}`}>
                    {customer.status}
                  </span>
                </td>

                <td>
                  <button
                    className={`customer-action ${customer.status.toLowerCase()}`}
                    onClick={() => toggleStatus(customer.id)}
                  >
                    {customer.status === 'Active' ? <FiLock /> : <FiUnlock />}
                    {customer.status === 'Active' ? 'Freeze' : 'Unfreeze'}
                  </button>
                </td>
              </tr>
            ))}

            {filteredCustomers.length === 0 && (
              <tr>
                <td colSpan="4" className="customers-empty">
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
}

export default Customers;

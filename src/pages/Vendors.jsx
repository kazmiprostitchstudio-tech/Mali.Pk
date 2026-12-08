
import { useState } from 'react';
import {
  FiSearch,
  FiShoppingBag,
  FiCheck,
  FiX,
  FiLock,
  FiUnlock
} from 'react-icons/fi';

import './Vendors.css';

function Vendors() {
  const [search, setSearch] = useState('');

  const [vendors, setVendors] = useState([
    {
      id: 1,
      name: 'Green World Nursery',
      email: 'green@gmail.com',
      status: 'Approved',
      account: 'Active'
    },
    {
      id: 2,
      name: 'Plant Paradise',
      email: 'paradise@gmail.com',
      status: 'Pending',
      account: 'Active'
    },
    {
      id: 3,
      name: 'Nature Garden Store',
      email: 'nature@gmail.com',
      status: 'Approved',
      account: 'Active'
    },
    {
      id: 4,
      name: 'Royal Plants',
      email: 'royal@gmail.com',
      status: 'Rejected',
      account: 'Active'
    },
    {
      id: 5,
      name: 'Fresh Leaf Nursery',
      email: 'fresh@gmail.com',
      status: 'Pending',
      account: 'Frozen'
    }
  ]);

  const updateStatus = (id, status) => {
    setVendors((previous) =>
      previous.map((vendor) =>
        vendor.id === id ? { ...vendor, status } : vendor
      )
    );
  };

  const toggleAccount = (id) => {
    setVendors((previous) =>
      previous.map((vendor) =>
        vendor.id === id
          ? {
              ...vendor,
              account: vendor.account === 'Active' ? 'Frozen' : 'Active'
            }
          : vendor
      )
    );
  };

  const filteredVendors = vendors.filter((vendor) =>
    `${vendor.name} ${vendor.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="vendors-page">

      <div className="vendors-heading">
        <div>
          <h1>Nursery Vendors</h1>
          <p>Review and manage nursery vendor accounts.</p>
        </div>

        <div className="vendors-total">
          Total Vendors: {vendors.length}
        </div>
      </div>

      <div className="vendors-search">
        <FiSearch />
        <input
          type="text"
          placeholder="Search vendor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="vendors-table-wrapper">
        <table className="vendors-table">

          <thead>
            <tr>
              <th>Nursery Vendor</th>
              <th>Email Address</th>
              <th>Application</th>
              <th>Account</th>
              <th>Application Action</th>
              <th>Account Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredVendors.map((vendor) => (
              <tr key={vendor.id}>

                <td>
                  <div className="vendor-name">
                    <div className="vendor-avatar">
                      <FiShoppingBag />
                    </div>
                    {vendor.name}
                  </div>
                </td>

                <td>{vendor.email}</td>

                <td>
                  <span className={`vendor-status ${vendor.status.toLowerCase()}`}>
                    {vendor.status}
                  </span>
                </td>

                <td>
                  <span className={`vendor-status ${vendor.account.toLowerCase()}`}>
                    {vendor.account}
                  </span>
                </td>

                <td>
                  {vendor.status === 'Pending' ? (
                    <div className="vendor-approval-actions">
                      <button
                        className="vendor-approve"
                        onClick={() => updateStatus(vendor.id, 'Approved')}
                        title="Approve"
                      >
                        <FiCheck />
                      </button>

                      <button
                        className="vendor-reject"
                        onClick={() => updateStatus(vendor.id, 'Rejected')}
                        title="Reject"
                      >
                        <FiX />
                      </button>
                    </div>
                  ) : (
                    <span className="vendor-no-action">No action</span>
                  )}
                </td>

                <td>
                  <button
                    className={`vendor-account-btn ${vendor.account.toLowerCase()}`}
                    onClick={() => toggleAccount(vendor.id)}
                  >
                    {vendor.account === 'Active' ? <FiLock /> : <FiUnlock />}
                    {vendor.account === 'Active' ? 'Freeze' : 'Unfreeze'}
                  </button>
                </td>

              </tr>
            ))}

            {filteredVendors.length === 0 && (
              <tr>
                <td colSpan="6" className="vendors-empty">
                  No vendors found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
}

export default Vendors;

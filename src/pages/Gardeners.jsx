
import { useState } from 'react';
import {
  FiSearch,
  FiUser,
  FiCheck,
  FiX,
  FiLock,
  FiUnlock
} from 'react-icons/fi';

import './Gardeners.css';

function Gardeners() {
  const [search, setSearch] = useState('');

  const [gardeners, setGardeners] = useState([
    {
      id: 1,
      name: 'Ali Ahmed',
      email: 'ali@garden.com',
      status: 'Approved',
      account: 'Active'
    },
    {
      id: 2,
      name: 'Usman Khan',
      email: 'usman@garden.com',
      status: 'Pending',
      account: 'Active'
    },
    {
      id: 3,
      name: 'Ahmed Raza',
      email: 'ahmed@garden.com',
      status: 'Approved',
      account: 'Frozen'
    },
    {
      id: 4,
      name: 'Bilal Hussain',
      email: 'bilal@garden.com',
      status: 'Rejected',
      account: 'Active'
    },
    {
      id: 5,
      name: 'Hassan Ali',
      email: 'hassan@garden.com',
      status: 'Pending',
      account: 'Active'
    }
  ]);

  const updateStatus = (id, status) => {
    setGardeners((previous) =>
      previous.map((gardener) =>
        gardener.id === id
          ? { ...gardener, status }
          : gardener
      )
    );
  };

  const toggleAccount = (id) => {
    setGardeners((previous) =>
      previous.map((gardener) =>
        gardener.id === id
          ? {
              ...gardener,
              account: gardener.account === 'Active' ? 'Frozen' : 'Active'
            }
          : gardener
      )
    );
  };

  const filteredGardeners = gardeners.filter((gardener) =>
    `${gardener.name} ${gardener.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="gardeners-page">

      <div className="gardeners-heading">
        <div>
          <h1>Gardeners Management</h1>
          <p>Review applications and manage gardener accounts.</p>
        </div>

        <div className="gardeners-total">
          Total Gardeners: {gardeners.length}
        </div>
      </div>

      <div className="gardeners-search">
        <FiSearch />
        <input
          type="text"
          placeholder="Search gardener..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="gardeners-table-wrapper">
        <table className="gardeners-table">

          <thead>
            <tr>
              <th>Gardener</th>
              <th>Email</th>
              <th>Application</th>
              <th>Account</th>
              <th>Application Action</th>
              <th>Account Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredGardeners.map((gardener) => (
              <tr key={gardener.id}>

                <td>
                  <div className="gardener-name">
                    <div className="gardener-avatar">
                      <FiUser />
                    </div>
                    {gardener.name}
                  </div>
                </td>

                <td>{gardener.email}</td>

                <td>
                  <span className={`gardener-status ${gardener.status.toLowerCase()}`}>
                    {gardener.status}
                  </span>
                </td>

                <td>
                  <span className={`gardener-status ${gardener.account.toLowerCase()}`}>
                    {gardener.account}
                  </span>
                </td>

                <td>
                  {gardener.status === 'Pending' ? (
                    <div className="gardener-approval-actions">
                      <button
                        className="approve-btn"
                        onClick={() => updateStatus(gardener.id, 'Approved')}
                        title="Approve"
                      >
                        <FiCheck />
                      </button>

                      <button
                        className="reject-btn"
                        onClick={() => updateStatus(gardener.id, 'Rejected')}
                        title="Reject"
                      >
                        <FiX />
                      </button>
                    </div>
                  ) : (
                    <span className="no-action">No action</span>
                  )}
                </td>

                <td>
                  <button
                    className={`gardener-account-btn ${gardener.account.toLowerCase()}`}
                    onClick={() => toggleAccount(gardener.id)}
                  >
                    {gardener.account === 'Active' ? <FiLock /> : <FiUnlock />}
                    {gardener.account === 'Active' ? 'Freeze' : 'Unfreeze'}
                  </button>
                </td>

              </tr>
            ))}

            {filteredGardeners.length === 0 && (
              <tr>
                <td colSpan="6" className="gardeners-empty">
                  No gardeners found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
}

export default Gardeners;

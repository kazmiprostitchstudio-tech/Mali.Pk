
import { useState } from 'react';
import {
  FiSearch,
  FiActivity,
  FiCheck,
  FiX,
  FiLock,
  FiUnlock
} from 'react-icons/fi';

import './Doctors.css';

function Doctors() {
  const [search, setSearch] = useState('');

  const [doctors, setDoctors] = useState([
    {
      id: 1,
      name: 'Dr. Ahmed Ali',
      email: 'ahmed@doctor.com',
      specialization: 'Plant Pathology',
      status: 'Approved',
      account: 'Active'
    },
    {
      id: 2,
      name: 'Dr. Sara Khan',
      email: 'sara@doctor.com',
      specialization: 'Plant Diseases',
      status: 'Pending',
      account: 'Active'
    },
    {
      id: 3,
      name: 'Dr. Usman Raza',
      email: 'usman@doctor.com',
      specialization: 'Horticulture',
      status: 'Approved',
      account: 'Active'
    },
    {
      id: 4,
      name: 'Dr. Ayesha Noor',
      email: 'ayesha@doctor.com',
      specialization: 'Plant Nutrition',
      status: 'Rejected',
      account: 'Active'
    },
    {
      id: 5,
      name: 'Dr. Bilal Ahmed',
      email: 'bilal@doctor.com',
      specialization: 'Plant Pathology',
      status: 'Pending',
      account: 'Frozen'
    }
  ]);

  const updateStatus = (id, status) => {
    setDoctors((previous) =>
      previous.map((doctor) =>
        doctor.id === id ? { ...doctor, status } : doctor
      )
    );
  };

  const toggleAccount = (id) => {
    setDoctors((previous) =>
      previous.map((doctor) =>
        doctor.id === id
          ? {
              ...doctor,
              account: doctor.account === 'Active' ? 'Frozen' : 'Active'
            }
          : doctor
      )
    );
  };

  const filteredDoctors = doctors.filter((doctor) =>
    `${doctor.name} ${doctor.email} ${doctor.specialization}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="doctors-page">

      <div className="doctors-heading">
        <div>
          <h1>Plant Doctors Management</h1>
          <p>Review doctor applications and manage accounts.</p>
        </div>

        <div className="doctors-total">
          Total Doctors: {doctors.length}
        </div>
      </div>

      <div className="doctors-search">
        <FiSearch />
        <input
          type="text"
          placeholder="Search doctor or specialization..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="doctors-table-wrapper">
        <table className="doctors-table">

          <thead>
            <tr>
              <th>Plant Doctor</th>
              <th>Email</th>
              <th>Specialization</th>
              <th>Application</th>
              <th>Account</th>
              <th>Application Action</th>
              <th>Account Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredDoctors.map((doctor) => (
              <tr key={doctor.id}>

                <td>
                  <div className="doctor-name">
                    <div className="doctor-avatar">
                      <FiActivity />
                    </div>
                    {doctor.name}
                  </div>
                </td>

                <td>{doctor.email}</td>

                <td>{doctor.specialization}</td>

                <td>
                  <span className={`doctor-status ${doctor.status.toLowerCase()}`}>
                    {doctor.status}
                  </span>
                </td>

                <td>
                  <span className={`doctor-status ${doctor.account.toLowerCase()}`}>
                    {doctor.account}
                  </span>
                </td>

                <td>
                  {doctor.status === 'Pending' ? (
                    <div className="doctor-approval-actions">
                      <button
                        className="doctor-approve"
                        onClick={() => updateStatus(doctor.id, 'Approved')}
                        title="Approve"
                      >
                        <FiCheck />
                      </button>

                      <button
                        className="doctor-reject"
                        onClick={() => updateStatus(doctor.id, 'Rejected')}
                        title="Reject"
                      >
                        <FiX />
                      </button>
                    </div>
                  ) : (
                    <span className="doctor-no-action">No action</span>
                  )}
                </td>

                <td>
                  <button
                    className={`doctor-account-btn ${doctor.account.toLowerCase()}`}
                    onClick={() => toggleAccount(doctor.id)}
                  >
                    {doctor.account === 'Active' ? <FiLock /> : <FiUnlock />}
                    {doctor.account === 'Active' ? 'Freeze' : 'Unfreeze'}
                  </button>
                </td>

              </tr>
            ))}

            {filteredDoctors.length === 0 && (
              <tr>
                <td colSpan="7" className="doctors-empty">
                  No doctors found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
}

export default Doctors;

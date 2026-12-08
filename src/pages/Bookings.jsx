
import { useState } from 'react';
import {
  FiSearch,
  FiCalendar
} from 'react-icons/fi';

import './Bookings.css';

function Bookings() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const [bookings, setBookings] = useState([
    {
      id: 'BK-1001',
      customer: 'Ali Ahmed',
      provider: 'Usman Gardener',
      type: 'Gardener',
      date: '2026-12-08',
      time: '10:00 AM',
      status: 'Pending'
    },
    {
      id: 'BK-1002',
      customer: 'Sara Malik',
      provider: 'Dr. Ahmed Ali',
      type: 'Plant Doctor',
      date: '2026-12-09',
      time: '12:00 PM',
      status: 'Confirmed'
    },
    {
      id: 'BK-1003',
      customer: 'Ahmed Khan',
      provider: 'Bilal Gardener',
      type: 'Gardener',
      date: '2026-12-10',
      time: '03:00 PM',
      status: 'Completed'
    },
    {
      id: 'BK-1004',
      customer: 'Ayesha Noor',
      provider: 'Dr. Sara Khan',
      type: 'Plant Doctor',
      date: '2026-12-11',
      time: '11:00 AM',
      status: 'Cancelled'
    },
    {
      id: 'BK-1005',
      customer: 'Usman Tariq',
      provider: 'Hassan Gardener',
      type: 'Gardener',
      date: '2026-12-12',
      time: '04:00 PM',
      status: 'Pending'
    }
  ]);

  const updateBookingStatus = (id, status) => {
    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === id ? { ...booking, status } : booking
      )
    );
  };

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      `${booking.id} ${booking.customer} ${booking.provider}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesType =
      typeFilter === 'All' || booking.type === typeFilter;

    return matchesSearch && matchesType;
  });

  return (
    <div className="bookings-page">

      <div className="bookings-heading">
        <div>
          <h1>Bookings Management</h1>
          <p>Manage gardener bookings and plant doctor appointments.</p>
        </div>

        <div className="bookings-total">
          Total Bookings: {bookings.length}
        </div>
      </div>

      <div className="bookings-toolbar">

        <div className="bookings-search">
          <FiSearch />
          <input
            type="text"
            placeholder="Search booking or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="booking-filter"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="All">All Bookings</option>
          <option value="Gardener">Gardener</option>
          <option value="Plant Doctor">Plant Doctor</option>
        </select>

      </div>

      <div className="bookings-table-wrapper">
        <table className="bookings-table">

          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Customer</th>
              <th>Provider</th>
              <th>Type</th>
              <th>Date & Time</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredBookings.map((booking) => (
              <tr key={booking.id}>

                <td>
                  <div className="booking-id">
                    <FiCalendar />
                    {booking.id}
                  </div>
                </td>

                <td>{booking.customer}</td>

                <td>{booking.provider}</td>

                <td>
                  <span className={`booking-type ${booking.type === 'Gardener' ? 'gardener' : 'doctor'}`}>
                    {booking.type}
                  </span>
                </td>

                <td>
                  <div className="booking-date">
                    <span>{booking.date}</span>
                    <small>{booking.time}</small>
                  </div>
                </td>

                <td>
                  <span className={`booking-status ${booking.status.toLowerCase()}`}>
                    {booking.status}
                  </span>
                </td>

                <td>
                  <select
                    className="booking-status-select"
                    value={booking.status}
                    onChange={(e) =>
                      updateBookingStatus(booking.id, e.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>

              </tr>
            ))}

            {filteredBookings.length === 0 && (
              <tr>
                <td colSpan="7" className="bookings-empty">
                  No bookings found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
}

export default Bookings;

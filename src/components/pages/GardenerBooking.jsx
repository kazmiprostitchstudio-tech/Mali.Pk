
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiCalendar,
  FiClock,
  FiMapPin,
  FiShield,
  FiCheckCircle,
  FiArrowUpRight,
  FiUser
} from 'react-icons/fi';

import './GardenerBooking.css';

const gardeners = [
  {
    id: '1',
    name: 'Ahmed Khan',
    profession: 'Professional Gardener',
    location: 'DHA, Karachi',
    rating: '4.9',
    price: '2,500',
    image: 'https://images.unsplash.com/photo-1599685315640-4ec7b1b7c8a5?w=300&q=85',
    services: [
      { name: 'Garden Maintenance', price: '2,500' },
      { name: 'Plant Care', price: '1,500' },
      { name: 'Lawn Maintenance', price: '3,000' }
    ]
  },
  {
    id: '2',
    name: 'Usman Ali',
    profession: 'Garden & Landscape Expert',
    location: 'Gulshan, Karachi',
    rating: '4.8',
    price: '3,000',
    image: 'https://images.unsplash.com/photo-1622383563227-04401ab4e5ea?w=300&q=85',
    services: [
      { name: 'Landscape Design', price: '3,000' },
      { name: 'Lawn Care', price: '2,000' },
      { name: 'Garden Maintenance', price: '2,500' }
    ]
  },
  {
    id: '3',
    name: 'Bilal Ahmed',
    profession: 'Plant Care Specialist',
    location: 'Clifton, Karachi',
    rating: '4.9',
    price: '2,000',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=300&q=85',
    services: [
      { name: 'Plant Care', price: '2,000' },
      { name: 'Garden Cleaning', price: '1,500' },
      { name: 'Plant Maintenance', price: '2,000' }
    ]
  }
];

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function GardenerBooking() {
  const { id } = useParams();

  const gardener = gardeners.find((item) => item.id === id);

  const [service, setService] = useState(gardener?.services[0]?.name || '');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [showLoginMessage, setShowLoginMessage] = useState(false);

  if (!gardener) {
    return (
      <div className="booking-not-found">
        <h2>Gardener Not Found</h2>
        <Link to="/#gardeners">Back to Gardeners</Link>
      </div>
    );
  }

  const selectedService = gardener.services.find(
    (item) => item.name === service
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowLoginMessage(true);
  };

  return (
    <div className="booking-page">
      <div className="booking-container">

        <Link
          to={`/gardeners/${gardener.id}`}
          className="booking-back"
        >
          <FiArrowLeft />
          Back to Gardener Profile
        </Link>

        <div className="booking-heading">
          <span className="booking-eyebrow">MALI.PK SERVICES</span>
          <h1>Book Your Gardener</h1>
          <p>
            Complete your booking details and schedule your gardening service.
          </p>
        </div>

        <div className="booking-layout">

          <div className="booking-form-card">
            <div className="booking-card-heading">
              <div className="booking-heading-icon">
                <FiCalendar />
              </div>

              <div>
                <h2>Booking Details</h2>
                <p>Fill in the information below.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="booking-field">
                <label htmlFor="service">Select Service</label>

                <select
                  id="service"
                  value={service}
                  onChange={(e) => {
                    setService(e.target.value);
                    setShowLoginMessage(false);
                  }}
                  required
                >
                  {gardener.services.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name} - Rs. {item.price}
                    </option>
                  ))}
                </select>
              </div>

              <div className="booking-fields-row">

                <div className="booking-field">
                  <label htmlFor="booking-date">Booking Date</label>

                  <div className="booking-input-icon">
                    <FiCalendar />
                    <input
                      id="booking-date"
                      type="date"
                      min={getTodayDate()}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setShowLoginMessage(false);
                      }}
                      required
                    />
                  </div>
                </div>

                <div className="booking-field">
                  <label htmlFor="booking-time">Preferred Time</label>

                  <div className="booking-input-icon">
                    <FiClock />
                    <select
                      id="booking-time"
                      value={time}
                      onChange={(e) => {
                        setTime(e.target.value);
                        setShowLoginMessage(false);
                      }}
                      required
                    >
                      <option value="">Select time</option>
                      <option value="09:00 AM">09:00 AM</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="12:00 PM">12:00 PM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="03:00 PM">03:00 PM</option>
                      <option value="04:00 PM">04:00 PM</option>
                      <option value="05:00 PM">05:00 PM</option>
                    </select>
                  </div>
                </div>

              </div>

              <div className="booking-field">
                <label htmlFor="booking-address">Service Address</label>

                <div className="booking-input-icon">
                  <FiMapPin />
                  <input
                    id="booking-address"
                    type="text"
                    placeholder="Enter your complete address"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setShowLoginMessage(false);
                    }}
                    required
                  />
                </div>
              </div>

              <div className="booking-field">
                <label htmlFor="booking-instructions">
                  Additional Instructions
                  <span> (Optional)</span>
                </label>

                <textarea
                  id="booking-instructions"
                  rows="4"
                  placeholder="Tell us more about your garden or any special requirements..."
                  value={instructions}
                  onChange={(e) => {
                    setInstructions(e.target.value);
                    setShowLoginMessage(false);
                  }}
                />
              </div>

              {showLoginMessage && (
                <div className="booking-login-message">
                  <FiShield />
                  <div>
                    <strong>Customer login required</strong>
                    <p>
                      Your booking details are ready. Please sign in to continue.
                      We will connect the login system in the next step.
                    </p>
                  </div>
                </div>
              )}

              <button type="submit" className="booking-submit-btn">
                Continue to Sign In <FiArrowUpRight />
              </button>

              <p className="booking-form-note">
                You can browse gardeners without an account. Login is required
                when you place a booking.
              </p>

            </form>
          </div>

          <aside className="booking-summary-card">

            <span className="booking-summary-label">YOUR PROFESSIONAL</span>

            <div className="booking-gardener">
              <img src={gardener.image} alt={gardener.name} />

              <div>
                <h3>{gardener.name}</h3>
                <p>{gardener.profession}</p>

                <span className="booking-gardener-rating">
                  <FiCheckCircle /> Verified Professional
                </span>
              </div>
            </div>

            <div className="booking-summary-divider"></div>

            <h3 className="booking-summary-title">Booking Summary</h3>

            <div className="booking-summary-row">
              <span>Selected Service</span>
              <strong>{service || 'Not selected'}</strong>
            </div>

            <div className="booking-summary-row">
              <span>Date</span>
              <strong>{date || 'Not selected'}</strong>
            </div>

            <div className="booking-summary-row">
              <span>Time</span>
              <strong>{time || 'Not selected'}</strong>
            </div>

            <div className="booking-summary-row">
              <span>Location</span>
              <strong>{gardener.location}</strong>
            </div>

            <div className="booking-summary-divider"></div>

            <div className="booking-total">
              <span>Estimated Service Fee</span>
              <strong>
                Rs. {selectedService?.price || gardener.price}
              </strong>
            </div>

            <p className="booking-price-note">
              Final price and availability will be confirmed by the gardener.
            </p>

            <div className="booking-trust-note">
              <FiShield />
              <div>
                <strong>Secure Booking</strong>
                <p>Your booking details are kept private.</p>
              </div>
            </div>

          </aside>

        </div>

      </div>
    </div>
  );
}

export default GardenerBooking;

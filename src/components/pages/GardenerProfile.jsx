import { Link, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiArrowUpRight,
  FiMapPin,
  FiStar,
  FiClock,
  FiCheckCircle,
  FiCalendar,
  FiShield
} from 'react-icons/fi';

import './GardenerProfile.css';

const gardeners = [
  {
    id: '1',
    name: 'Ahmed Khan',
    profession: 'Professional Gardener',
    location: 'DHA, Karachi',
    experience: '5 Years',
    rating: '4.9',
    reviews: 48,
    price: '2,500',
    image: 'https://images.unsplash.com/photo-1599685315640-4ec7b1b7c8a5?w=900&q=85',
    about: 'Ahmed is an experienced gardening professional who loves creating healthy and beautiful green spaces. He provides reliable garden maintenance and plant care services.',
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
    experience: '7 Years',
    rating: '4.8',
    reviews: 36,
    price: '3,000',
    image: 'https://images.unsplash.com/photo-1622383563227-04401ab4e5ea?w=900&q=85',
    about: 'Usman specializes in landscape planning and garden improvement. He helps customers create attractive outdoor spaces.',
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
    experience: '4 Years',
    rating: '4.9',
    reviews: 29,
    price: '2,000',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=900&q=85',
    about: 'Bilal focuses on plant health, regular plant care and maintaining healthy home gardens.',
    services: [
      { name: 'Plant Care', price: '2,000' },
      { name: 'Garden Cleaning', price: '1,500' },
      { name: 'Plant Maintenance', price: '2,000' }
    ]
  }
];

function GardenerProfile() {
  const { id } = useParams();

  const gardener = gardeners.find((item) => item.id === id);

  if (!gardener) {
    return (
      <div className="profile-not-found">
        <h2>Gardener Not Found</h2>
        <Link to="/#gardeners">Back to Gardeners</Link>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        <Link to="/" className="profile-back">
          <FiArrowLeft /> Back to Home
        </Link>

        <div className="profile-cover">
          <img src={gardener.image} alt={gardener.name} />
          <div className="profile-cover-overlay"></div>

          <span className="profile-cover-label">
            <FiCheckCircle /> Verified Professional
          </span>
        </div>

        <div className="profile-main">

          <div className="profile-left">

            <section className="profile-intro">
              <div className="profile-name-row">
                <div>
                  <span className="profile-profession">
                    {gardener.profession}
                  </span>

                  <h1>{gardener.name}</h1>

                  <div className="profile-location">
                    <FiMapPin /> {gardener.location}
                  </div>
                </div>

                <div className="profile-rating">
                  <FiStar />
                  <strong>{gardener.rating}</strong>
                  <span>({gardener.reviews} reviews)</span>
                </div>
              </div>

              <div className="profile-stats">
                <div>
                  <FiClock />
                  <span>
                    <strong>{gardener.experience}</strong> Experience
                  </span>
                </div>

                <div>
                  <FiCheckCircle />
                  <span>
                    <strong>Verified</strong> Professional
                  </span>
                </div>

                <div>
                  <FiStar />
                  <span>
                    <strong>{gardener.rating}/5</strong> Rating
                  </span>
                </div>
              </div>
            </section>

            <section className="profile-info-card">
              <span className="profile-section-label">INTRODUCTION</span>
              <h2>About the Gardener</h2>
              <p>{gardener.about}</p>
            </section>

            <section className="profile-info-card">
              <span className="profile-section-label">WHAT I OFFER</span>
              <h2>Services & Pricing</h2>

              <div className="profile-services">
                {gardener.services.map((service) => (
                  <div className="profile-service" key={service.name}>
                    <div>
                      <FiCheckCircle />
                      <strong>{service.name}</strong>
                    </div>

                    <span>Rs. {service.price}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="profile-info-card" id="booking-info">
              <span className="profile-section-label">AVAILABILITY</span>
              <h2>Working Schedule</h2>

              <div className="profile-availability">
                <FiCalendar />

                <div>
                  <strong>Availability to be confirmed</strong>
                  <p>Choose a booking date in the next step.</p>
                </div>
              </div>
            </section>

          </div>

          <aside className="profile-booking-card">
            <span className="profile-section-label">
              BOOK THIS PROFESSIONAL
            </span>

            <h2>Ready to grow your garden?</h2>

            <div className="profile-booking-price">
              <span>Starting from</span>
              <strong>Rs. {gardener.price}</strong>
              <small>/ visit</small>
            </div>

            <Link
              to={`/gardeners/${gardener.id}/book`}
              className="profile-book-btn"
            >
              Continue to Booking <FiArrowUpRight />
            </Link>

            <div className="profile-secure-note">
              <FiShield />
              <span>
                Your booking details will be handled securely.
              </span>
            </div>

            <div className="profile-booking-divider"></div>

            <div className="profile-booking-detail">
              <FiMapPin />
              <span>{gardener.location}</span>
            </div>

            <div className="profile-booking-detail">
              <FiClock />
              <span>{gardener.experience} experience</span>
            </div>

            <div className="profile-booking-detail">
              <FiCheckCircle />
              <span>Verified profile</span>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}

export default GardenerProfile;

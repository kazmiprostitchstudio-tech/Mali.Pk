
import { Link } from 'react-router-dom';

import {
  FiMapPin,
  FiStar,
  FiClock,
  FiArrowUpRight,
  FiCheckCircle
} from 'react-icons/fi';

import './GardenerCard.css';

const gardeners = [
  {
    id: 1,
    name: 'Ahmed Khan',
    profession: 'Professional Gardener',
    location: 'DHA, Karachi',
    experience: '5 Years Experience',
    rating: '4.9',
    reviews: 48,
    price: '2,500',
    image: 'https://images.unsplash.com/photo-1599685315640-4ec7b1b7c8a5?w=600&q=85',
    services: ['Garden Care', 'Plant Maintenance']
  },
  {
    id: 2,
    name: 'Usman Ali',
    profession: 'Garden & Landscape Expert',
    location: 'Gulshan, Karachi',
    experience: '7 Years Experience',
    rating: '4.8',
    reviews: 36,
    price: '3,000',
    image: 'https://images.unsplash.com/photo-1622383563227-04401ab4e5ea?w=600&q=85',
    services: ['Landscape Design', 'Lawn Care']
  },
  {
    id: 3,
    name: 'Bilal Ahmed',
    profession: 'Plant Care Specialist',
    location: 'Clifton, Karachi',
    experience: '4 Years Experience',
    rating: '4.9',
    reviews: 29,
    price: '2,000',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&q=85',
    services: ['Plant Care', 'Garden Cleaning']
  }
];

function GardenerCard() {
  return (
    <section className="gardeners-section" id="all-gardeners">
      <div className="gardeners-container">

        <div className="gardeners-heading">
          <div>
            <span className="section-eyebrow">
              MEET OUR PROFESSIONALS
            </span>

            <h2>Trusted hands for your garden</h2>

            <p>
              Explore skilled gardeners ready to take care of your green space.
            </p>
          </div>

          <a href="#all-gardeners" className="view-all-link">
            View all gardeners <FiArrowUpRight />
          </a>
        </div>

        <div className="gardeners-grid">
          {gardeners.map((gardener) => (
            <article className="gardener-card" key={gardener.id}>

              <div className="gardener-image-wrapper">
                <img
                  src={gardener.image}
                  alt={gardener.name}
                />

                <span className="gardener-verified">
                  <FiCheckCircle /> Verified
                </span>

                <div className="gardener-rating">
                  <FiStar />
                  <strong>{gardener.rating}</strong>
                  <span>({gardener.reviews})</span>
                </div>
              </div>

              <div className="gardener-card-content">

                <span className="gardener-profession">
                  {gardener.profession}
                </span>

                <h3>{gardener.name}</h3>

                <div className="gardener-info">
                  <span>
                    <FiMapPin /> {gardener.location}
                  </span>

                  <span>
                    <FiClock /> {gardener.experience}
                  </span>
                </div>

                <div className="gardener-services">
                  {gardener.services.map((service) => (
                    <span key={service}>{service}</span>
                  ))}
                </div>

                <div className="gardener-card-footer">

                  <div className="gardener-price">
                    <span>Starting from</span>
                    <strong>Rs. {gardener.price}</strong>
                    <small>/ visit</small>
                  </div>

                  <Link
                    to={`/gardeners/${gardener.id}`}
                    className="gardener-book-btn"
                  >
                    View Profile <FiArrowUpRight />
                  </Link>

                </div>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}

export default GardenerCard;


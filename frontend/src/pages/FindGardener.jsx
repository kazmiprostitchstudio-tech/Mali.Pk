
import { Link } from 'react-router-dom'
import {
  FiSearch,
  FiStar,
  FiMapPin,
  FiCheckCircle,
  FiScissors,
  FiHome,
  FiCalendar,
  FiArrowRight
} from 'react-icons/fi'
import '../App.css'

const gardeners = [
  {
    name: 'Muhammad Usman',
    service: 'Home Garden Maintenance',
    experience: '7 Years Experience',
    location: 'Karachi',
    rating: '4.9',
    reviews: '85 Reviews',
    price: 'Rs. 2,000 / Visit',
    image: 'https://images.unsplash.com/photo-1599685315640-7ec6c7e7f4d5?w=600'
  },
  {
    name: 'Ali Hassan',
    service: 'Landscape & Lawn Design',
    experience: '5 Years Experience',
    location: 'Lahore',
    rating: '4.8',
    reviews: '64 Reviews',
    price: 'Rs. 2,500 / Visit',
    image: 'https://images.unsplash.com/photo-1622383563227-04401ab4e5ea?w=600'
  },
  {
    name: 'Bilal Ahmed',
    service: 'Plant Care & Pruning',
    experience: '6 Years Experience',
    location: 'Islamabad',
    rating: '5.0',
    reviews: '102 Reviews',
    price: 'Rs. 1,800 / Visit',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600'
  }
]

function FindGardener() {
  return (
    <div className="site-wrapper">

      <section className="gardener-hero">
        <div className="container">
          <span className="section-tag">PROFESSIONAL GARDENERS</span>
          <h1>Find the Right Gardener for Your Green Space.</h1>
          <p>
            Connect with gardening professionals for home garden
            care, landscaping, pruning and maintenance.
          </p>

          <div className="gardener-search">
            <FiSearch />
            <input placeholder="Search by service or gardener..." />
            <select defaultValue="">
              <option value="" disabled>Select City</option>
              <option>Karachi</option>
              <option>Lahore</option>
              <option>Islamabad</option>
            </select>
            <button>Search</button>
          </div>
        </div>
      </section>

      <section className="gardener-categories section-padding">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">GARDENING SERVICES</span>
            <h2>What Do You Need?</h2>
          </div>

          <div className="gardener-category-grid">
            <div className="gardener-category">
              <FiHome />
              <h3>Home Garden Care</h3>
              <p>Regular plant care and garden maintenance.</p>
            </div>

            <div className="gardener-category">
              <FiScissors />
              <h3>Pruning & Trimming</h3>
              <p>Professional trimming and plant shaping.</p>
            </div>

            <div className="gardener-category">
              <FiMapPin />
              <h3>Landscape Design</h3>
              <p>Beautiful outdoor garden planning and setup.</p>
            </div>

            <div className="gardener-category">
              <FiCalendar />
              <h3>Regular Maintenance</h3>
              <p>Schedule regular visits for your garden.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="gardener-list-section section-padding">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">MEET OUR GARDENERS</span>
            <h2>Explore Garden Professionals</h2>
            <p>Find gardening support for your home and outdoor spaces.</p>
          </div>

          <div className="gardener-grid">
            {gardeners.map((gardener, index) => (
              <div className="gardener-card" key={index}>
                <img src={gardener.image} alt={gardener.name} />

                <div className="gardener-card-content">
                  <div className="gardener-rating">
                    <FiStar /> {gardener.rating}
                    <span>{gardener.reviews}</span>
                  </div>

                  <h3>{gardener.name}</h3>
                  <p className="gardener-service">{gardener.service}</p>

                  <p><FiCheckCircle /> {gardener.experience}</p>
                  <p><FiMapPin /> {gardener.location}</p>

                  <div className="gardener-card-footer">
                    <strong>{gardener.price}</strong>
                    <Link to="/login">
                      Book Now <FiArrowRight />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="gardener-cta section-padding">
        <div className="container">
          <h2>Are You a Professional Gardener?</h2>
          <p>Join Mali.pk and connect with customers looking for gardening services.</p>
          <Link to="/signup" className="btn">
            Apply as a Gardener <FiArrowRight />
          </Link>
        </div>
      </section>

    </div>
  )
}

export default FindGardener

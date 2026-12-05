
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiSearch,
  FiMapPin,
  FiStar,
  FiArrowUpRight,
  FiSliders,
  FiBriefcase,
  FiX
} from 'react-icons/fi';

import './FindGardeners.css';

const gardeners = [
  {
    id: 1,
    name: 'Ahmed Khan',
    title: 'Professional Gardener',
    location: 'DHA Karachi',
    experience: 5,
    rating: 4.9,
    reviews: 48,
    price: 2500,
    services: ['Garden Care', 'Plant Maintenance'],
    image: 'https://images.unsplash.com/photo-1599685315640-4ec7b1b7c8a5?w=700'
  },
  {
    id: 2,
    name: 'Usman Ali',
    title: 'Garden & Landscape Expert',
    location: 'Gulshan Karachi',
    experience: 7,
    rating: 4.8,
    reviews: 36,
    price: 3000,
    services: ['Landscape Design', 'Lawn Care'],
    image: 'https://images.unsplash.com/photo-1622383563227-04401ab4e5ea?w=700'
  },
  {
    id: 3,
    name: 'Bilal Ahmed',
    title: 'Plant Care Specialist',
    location: 'Clifton Karachi',
    experience: 4,
    rating: 4.9,
    reviews: 29,
    price: 2000,
    services: ['Plant Care', 'Garden Cleaning'],
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=700'
  }
];

function FindGardeners() {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('All Locations');
  const [service, setService] = useState('All Services');
  const [rating, setRating] = useState('All Ratings');
  const [sort, setSort] = useState('recommended');

  const filteredGardeners = gardeners
    .filter((gardener) => {
      const matchesSearch =
        gardener.name.toLowerCase().includes(search.toLowerCase()) ||
        gardener.title.toLowerCase().includes(search.toLowerCase());

      const matchesLocation =
        location === 'All Locations' ||
        gardener.location === location;

      const matchesService =
        service === 'All Services' ||
        gardener.services.includes(service);

      const matchesRating =
        rating === 'All Ratings' ||
        gardener.rating >= Number(rating);

      return (
        matchesSearch &&
        matchesLocation &&
        matchesService &&
        matchesRating
      );
    })
    .sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price;
      if (sort === 'price-high') return b.price - a.price;
      if (sort === 'rating') return b.rating - a.rating;
      return 0;
    });

  const clearFilters = () => {
    setSearch('');
    setLocation('All Locations');
    setService('All Services');
    setRating('All Ratings');
    setSort('recommended');
  };

  return (
    <div className="find-gardeners-page">

      <section className="find-hero">
        <div className="find-hero-content">
          <span className="find-eyebrow">FIND YOUR GARDENING EXPERT</span>
          <h1>Find the right gardener for your <span>green space.</span></h1>
          <p>
            Discover skilled gardening professionals and find the right
            expert to take care of your plants and garden.
          </p>

          <div className="find-hero-search">
            <FiSearch />
            <input
              type="text"
              placeholder="Search gardener or expertise..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="find-main page-container">

        <div className="find-heading">
          <div>
            <span className="find-section-tag">OUR PROFESSIONALS</span>
            <h2>Explore Gardeners</h2>
            <p>Choose a professional for your gardening needs.</p>
          </div>

          <div className="find-total">
            <FiBriefcase />
            <span>{filteredGardeners.length} Gardeners Found</span>
          </div>
        </div>

        <div className="find-layout">

          <aside className="find-sidebar">
            <div className="filter-heading">
              <div>
                <FiSliders />
                <h3>Filters</h3>
              </div>
              <button onClick={clearFilters}>Clear all</button>
            </div>

            <div className="filter-group">
              <label>Search</label>
              <div className="filter-input">
                <FiSearch />
                <input
                  type="text"
                  placeholder="Gardener name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="filter-group">
              <label>Location</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option>All Locations</option>
                <option>DHA Karachi</option>
                <option>Gulshan Karachi</option>
                <option>Clifton Karachi</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Gardening Service</label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
              >
                <option>All Services</option>
                <option>Garden Care</option>
                <option>Plant Maintenance</option>
                <option>Landscape Design</option>
                <option>Lawn Care</option>
                <option>Plant Care</option>
                <option>Garden Cleaning</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Minimum Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
              >
                <option>All Ratings</option>
                <option value="4">4.0+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4.8">4.8+ Stars</option>
              </select>
            </div>
          </aside>

          <div className="find-results">

            <div className="find-results-top">
              <p>
                Showing <strong>{filteredGardeners.length}</strong> professionals
              </p>

              <select
                className="find-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="recommended">Recommended</option>
                <option value="rating">Highest Rated</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>

            {filteredGardeners.length > 0 ? (
              <div className="find-card-grid">
                {filteredGardeners.map((gardener) => (
                  <article className="find-gardener-card" key={gardener.id}>

                    <div className="find-card-image">
                      <img src={gardener.image} alt={gardener.name} />
                      <span className="find-verified">Verified Professional</span>
                    </div>

                    <div className="find-card-content">

                      <div className="find-card-title">
                        <div>
                          <h3>{gardener.name}</h3>
                          <p>{gardener.title}</p>
                        </div>

                        <div className="find-rating">
                          <FiStar />
                          <span>{gardener.rating}</span>
                        </div>
                      </div>

                      <div className="find-card-meta">
                        <span><FiMapPin /> {gardener.location}</span>
                        <span><FiBriefcase /> {gardener.experience} Years Experience</span>
                      </div>

                      <div className="find-service-tags">
                        {gardener.services.map((item) => (
                          <span key={item}>{item}</span>
                        ))}
                      </div>

                      <div className="find-card-bottom">
                        <div className="find-price">
                          <strong>Rs. {gardener.price.toLocaleString()}</strong>
                          <span>Starting price</span>
                        </div>

                        <Link
                          to={`/gardeners/${gardener.id}`}
                          className="find-profile-btn"
                        >
                          View Profile <FiArrowUpRight />
                        </Link>
                      </div>

                      <p className="find-reviews">
                        {gardener.reviews} customer reviews
                      </p>

                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="find-empty">
                <div><FiSearch /></div>
                <h3>No gardeners found</h3>
                <p>Try changing your search or filters.</p>
                <button onClick={clearFilters}>
                  <FiX /> Clear Filters
                </button>
              </div>
            )}

          </div>
        </div>
      </section>
    </div>
  );
}

export default FindGardeners;

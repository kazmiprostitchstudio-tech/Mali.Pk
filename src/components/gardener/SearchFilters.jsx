import { FiSearch, FiMapPin, FiSliders } from 'react-icons/fi';
import './SearchFilters.css';

function SearchFilters() {
  return (
    <section className="search-section" id="gardeners">
      <div className="search-heading">
        <div>
          <span className="section-eyebrow">FIND YOUR GARDEN EXPERT</span>
          <h2>Find the perfect gardener</h2>
          <p>Search trusted professionals for your gardening needs.</p>
        </div>
        <span className="search-heading-icon"><FiSliders /></span>
      </div>

      <div className="search-panel">
        <div className="search-field search-main-field">
          <FiSearch />
          <div>
            <label>SEARCH GARDENER</label>
            <input type="text" placeholder="Name or gardening service..." />
          </div>
        </div>

        <div className="search-field">
          <FiMapPin />
          <div>
            <label>LOCATION</label>
            <select defaultValue="">
              <option value="" disabled>Select city</option>
              <option>Karachi</option>
              <option>Lahore</option>
              <option>Islamabad</option>
              <option>Rawalpindi</option>
            </select>
          </div>
        </div>

        <div className="search-field">
          <FiSliders />
          <div>
            <label>SERVICE TYPE</label>
            <select defaultValue="">
              <option value="" disabled>All services</option>
              <option>Garden Maintenance</option>
              <option>Plant Care</option>
              <option>Landscape Design</option>
              <option>Lawn Care</option>
            </select>
          </div>
        </div>

        <button className="search-submit-btn">
          <FiSearch />
          Search
        </button>
      </div>

      <div className="search-bottom">
        <span>Popular services:</span>
        <button>Garden Maintenance</button>
        <button>Plant Care</button>
        <button>Lawn Care</button>
        <button>Landscape Design</button>
      </div>
    </section>
  );
}

export default SearchFilters;


import { useState } from 'react';
import { Search, ArrowRight, Leaf, Truck, ShieldCheck, Headphones } from 'lucide-react';
import { Link } from 'react-router-dom';

import MarketplaceNavbar from '../../marketplace/MarketplaceNavbar';
import ProductCard from '../../marketplace/ProductCard';
import MarketplaceFooter from '../../marketplace/MarketplaceFooter';

import './placehome.css';

const products = [
  {
    id: 1,
    name: 'Snake Plant',
    category: 'Indoor Plants',
    price: 1200,
    image: 'https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?w=600',
    vendor: 'Green Paradise Nursery',
    rating: 4.8,
    reviews: 24
  },
  {
    id: 2,
    name: 'Peace Lily',
    category: 'Indoor Plants',
    price: 1800,
    image: 'https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?w=600',
    vendor: 'Nature House',
    rating: 4.9,
    reviews: 32
  },
  {
    id: 3,
    name: 'Pink Rose Plant',
    category: 'Flowering Plants',
    price: 950,
    image: 'https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=600',
    vendor: 'Rose Garden Nursery',
    rating: 4.7,
    reviews: 18
  },
  {
    id: 4,
    name: 'Monstera Plant',
    category: 'Indoor Plants',
    price: 2500,
    image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600',
    vendor: 'Green Paradise Nursery',
    rating: 4.9,
    reviews: 41
  },
  {
    id: 5,
    name: 'Aloe Vera',
    category: 'Succulents',
    price: 700,
    image: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=600',
    vendor: 'Plant World',
    rating: 4.6,
    reviews: 15
  },
  {
    id: 6,
    name: 'Garden Palm',
    category: 'Outdoor Plants',
    price: 3200,
    image: 'https://images.unsplash.com/photo-1512428813834-c702c7702b78?w=600',
    vendor: 'Nature House',
    rating: 4.8,
    reviews: 27
  },
  {
    id: 7,
    name: 'Beautiful Cactus',
    category: 'Succulents',
    price: 850,
    image: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=600',
    vendor: 'Plant World',
    rating: 4.7,
    reviews: 21
  },
  {
    id: 8,
    name: 'Jasmine Plant',
    category: 'Flowering Plants',
    price: 1100,
    image: 'https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=600',
    vendor: 'Rose Garden Nursery',
    rating: 4.8,
    reviews: 29
  }
];

const categories = [
  'All Plants',
  'Indoor Plants',
  'Outdoor Plants',
  'Flowering Plants',
  'Succulents'
];

function placehome() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Plants');
  const [message, setMessage] = useState('');

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All Plants' ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleAddToCart = (product) => {
    const existingCart = JSON.parse(
      localStorage.getItem('maliCart') || '[]'
    );

    const existingProduct = existingCart.find(
      (item) => item.id === product.id
    );

    let updatedCart;

    if (existingProduct) {
      updatedCart = existingCart.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      updatedCart = [
        ...existingCart,
        { ...product, quantity: 1 }
      ];
    }

    localStorage.setItem('maliCart', JSON.stringify(updatedCart));

    setMessage(`${product.name} added to cart successfully!`);
  };

  return (
    <>
      <MarketplaceNavbar />

      <main className="market-home">

        {/* Hero Section */}
        <section className="market-hero">
          <div className="market-hero-container">

            <div className="market-hero-content">
              <span className="market-hero-tag">
                <Leaf size={16} />
                Welcome to Mali.pk Marketplace
              </span>

              <h1>
                Bring Nature
                <span> Into Your Home</span>
              </h1>

              <p>
                Discover beautiful plants, gardening essentials
                and trusted nursery vendors all in one place.
                Make your surroundings greener with Mali.pk.
              </p>

              <div className="market-hero-buttons">
                <a href="#products" className="market-shop-btn">
                  Explore Plants <ArrowRight size={18} />
                </a>

                <Link to="/find-gardeners" className="market-gardener-btn">
                  Find a Gardener
                </Link>
              </div>

              <div className="market-hero-stats">
                <div>
                  <h3>500+</h3>
                  <span>Plants</span>
                </div>

                <div>
                  <h3>50+</h3>
                  <span>Nurseries</span>
                </div>

                <div>
                  <h3>1000+</h3>
                  <span>Happy Customers</span>
                </div>
              </div>
            </div>

            <div className="market-hero-image">
              <img
                src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1000"
                alt="Beautiful green plants"
              />

              <div className="market-image-card">
                <Leaf size={22} />
                <div>
                  <strong>Grow Something Beautiful</strong>
                  <span>Make every space greener</span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Benefits */}
        <section className="market-benefits">
          <div className="market-benefit">
            <Truck size={28} />
            <div>
              <h3>Easy Shopping</h3>
              <p>Simple plant ordering</p>
            </div>
          </div>

          <div className="market-benefit">
            <ShieldCheck size={28} />
            <div>
              <h3>Trusted Nurseries</h3>
              <p>Shop from vendors</p>
            </div>
          </div>

          <div className="market-benefit">
            <Leaf size={28} />
            <div>
              <h3>Quality Plants</h3>
              <p>Bring nature home</p>
            </div>
          </div>

          <div className="market-benefit">
            <Headphones size={28} />
            <div>
              <h3>Customer Support</h3>
              <p>Here to help you</p>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="market-categories" id="categories">
          <div className="market-section-heading">
            <div>
              <span>EXPLORE OUR COLLECTION</span>
              <h2>Shop By Category</h2>
              <p>Find the perfect plants for your space.</p>
            </div>
          </div>

          <div className="market-category-list">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  selectedCategory === category ? 'selected' : ''
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        {/* Products */}
        <section className="market-products-section" id="products">

          <div className="market-products-heading">
            <div>
              <span>OUR PRODUCTS</span>
              <h2>Discover Our Plants</h2>
              <p>Choose your favourite plants from our nurseries.</p>
            </div>

            <Link to="/cart" className="market-view-cart">
              View Cart <ArrowRight size={17} />
            </Link>
          </div>

          {/* Search */}
          <div className="market-search-box">
            <Search size={21} />
            <input
              type="text"
              placeholder="Search plants by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {message && (
            <div className="market-success-message">
              {message}
              <button onClick={() => setMessage('')}>×</button>
            </div>
          )}

          <div className="market-products-grid">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))
            ) : (
              <div className="market-no-products">
                <Leaf size={35} />
                <h3>No Plants Found</h3>
                <p>Try another search or category.</p>
                <button
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('All Plants');
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>

        </section>

        {/* Call To Action */}
        <section className="market-cta">
          <div>
            <span>MAKE YOUR SPACE GREENER</span>
            <h2>Every Plant Has a Story. Start Yours Today!</h2>
            <p>Explore our collection and bring natural beauty into your life.</p>
          </div>

          <a href="#products">
            Shop Now <ArrowRight size={18} />
          </a>
        </section>

      </main>

      <MarketplaceFooter />
    </>
  );
}

export default placehome;

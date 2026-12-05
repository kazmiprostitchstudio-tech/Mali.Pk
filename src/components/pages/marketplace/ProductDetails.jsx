
import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Star, ArrowLeft, Truck, ShieldCheck } from 'lucide-react';

import MarketplaceNavbar from '../../marketplace/MarketplaceNavbar';
import MarketplaceFooter from '../../marketplace/MarketplaceFooter';

import './ProductDetails.css';

const products = [
  {
    id: 1,
    name: 'Snake Plant',
    category: 'Indoor Plants',
    price: 1200,
    image: 'https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?w=800',
    vendor: 'Green Paradise Nursery',
    rating: 4.8,
    reviews: 24,
    description: 'A beautiful and low-maintenance indoor plant. Snake plants are perfect for decorating homes and offices. They are easy to care for and grow well in indirect sunlight.',
    stock: 15
  },
  {
    id: 2,
    name: 'Peace Lily',
    category: 'Indoor Plants',
    price: 1800,
    image: 'https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?w=800',
    vendor: 'Nature House',
    rating: 4.9,
    reviews: 32,
    description: 'Peace Lily is a beautiful indoor plant with elegant green leaves and attractive white flowers. It adds natural beauty to your living space.',
    stock: 12
  },
  {
    id: 3,
    name: 'Pink Rose Plant',
    category: 'Flowering Plants',
    price: 950,
    image: 'https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=800',
    vendor: 'Rose Garden Nursery',
    rating: 4.7,
    reviews: 18,
    description: 'A lovely flowering rose plant that brings colour and beauty to your garden. Perfect for balconies and outdoor spaces.',
    stock: 20
  },
  {
    id: 4,
    name: 'Monstera Plant',
    category: 'Indoor Plants',
    price: 2500,
    image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800',
    vendor: 'Green Paradise Nursery',
    rating: 4.9,
    reviews: 41,
    description: 'Monstera is a popular decorative indoor plant known for its unique tropical leaves. A great choice for modern home interiors.',
    stock: 8
  },
  {
    id: 5,
    name: 'Aloe Vera',
    category: 'Succulents',
    price: 700,
    image: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=800',
    vendor: 'Plant World',
    rating: 4.6,
    reviews: 15,
    description: 'Aloe Vera is a hardy succulent plant that requires little maintenance. It is suitable for sunny windows and outdoor gardens.',
    stock: 25
  },
  {
    id: 6,
    name: 'Garden Palm',
    category: 'Outdoor Plants',
    price: 3200,
    image: 'https://images.unsplash.com/photo-1512428813834-c702c7702b78?w=800',
    vendor: 'Nature House',
    rating: 4.8,
    reviews: 27,
    description: 'A decorative palm plant that gives your garden a fresh tropical appearance. Ideal for outdoor landscaping.',
    stock: 10
  },
  {
    id: 7,
    name: 'Beautiful Cactus',
    category: 'Succulents',
    price: 850,
    image: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=800',
    vendor: 'Plant World',
    rating: 4.7,
    reviews: 21,
    description: 'A compact cactus plant that is easy to maintain and perfect for desks, shelves and small spaces.',
    stock: 18
  },
  {
    id: 8,
    name: 'Jasmine Plant',
    category: 'Flowering Plants',
    price: 1100,
    image: 'https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=800',
    vendor: 'Rose Garden Nursery',
    rating: 4.8,
    reviews: 29,
    description: 'Jasmine is a beautiful flowering plant known for its fragrant flowers. A lovely addition to balconies and gardens.',
    stock: 14
  }
];

function ProductDetails() {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  const product = products.find(
    (item) => item.id === Number(id)
  );

  const handleAddToCart = () => {
    const cart = JSON.parse(
      localStorage.getItem('maliCart') || '[]'
    );

    const existingProduct = cart.find(
      (item) => item.id === product.id
    );

    let updatedCart;

    if (existingProduct) {
      updatedCart = cart.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      updatedCart = [
        ...cart,
        { ...product, quantity }
      ];
    }

    localStorage.setItem('maliCart', JSON.stringify(updatedCart));

    setMessage('Product added to your cart successfully!');
  };

  if (!product) {
    return (
      <>
        <MarketplaceNavbar />
        <div className="product-not-found">
          <h2>Product Not Found</h2>
          <Link to="/marketplace">Back to Marketplace</Link>
        </div>
        <MarketplaceFooter />
      </>
    );
  }

  return (
    <>
      <MarketplaceNavbar />

      <main className="product-details-page">

        <Link to="/marketplace" className="product-back-link">
          <ArrowLeft size={18} />
          Back to Marketplace
        </Link>

        <div className="product-details-container">

          <div className="product-details-image">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="product-details-content">

            <span className="product-details-category">
              {product.category}
            </span>

            <h1>{product.name}</h1>

            <div className="product-details-rating">
              <Star size={17} fill="#E9A23B" color="#E9A23B" />
              <strong>{product.rating}</strong>
              <span>({product.reviews} Reviews)</span>
            </div>

            <h2 className="product-details-price">
              Rs. {product.price.toLocaleString('en-PK')}
            </h2>

            <p className="product-details-description">
              {product.description}
            </p>

            <div className="product-vendor-info">
              <span>Sold By</span>
              <strong>{product.vendor}</strong>
            </div>

            <div className="product-stock-info">
              Available Stock: <strong>{product.stock} Units</strong>
            </div>

            <div className="product-quantity">
              <span>Quantity</span>

              <div>
                <button
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(quantity - 1)}
                >
                  -
                </button>

                <span>{quantity}</span>

                <button
                  disabled={quantity >= product.stock}
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="product-details-total">
              <span>Total Price</span>
              <strong>
                Rs. {(product.price * quantity).toLocaleString('en-PK')}
              </strong>
            </div>

            <button
              className="product-add-cart"
              onClick={handleAddToCart}
            >
              <ShoppingCart size={19} />
              Add to Cart
            </button>

            {message && (
              <p className="product-success-message">{message}</p>
            )}

            <div className="product-details-features">
              <div>
                <Truck size={21} />
                <span>Convenient Ordering</span>
              </div>

              <div>
                <ShieldCheck size={21} />
                <span>Trusted Nursery Vendor</span>
              </div>
            </div>

          </div>
        </div>

      </main>

      <MarketplaceFooter />
    </>
  );
}

export default ProductDetails;

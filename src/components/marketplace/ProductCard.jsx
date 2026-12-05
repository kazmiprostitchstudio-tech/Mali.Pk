
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { useState } from 'react';
import './ProductCard.css';

function ProductCard({ product, onAddToCart }) {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <div className="market-product-card">

      <div className="market-product-image">
        <img src={product.image} alt={product.name} />

        <span className="market-product-category">
          {product.category}
        </span>

        <button
          className={`market-favorite-btn ${isFavorite ? 'active' : ''}`}
          onClick={() => setIsFavorite(!isFavorite)}
        >
          <Heart size={19} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="market-product-info">

        <div className="market-product-rating">
          <Star size={15} fill="#E9A23B" color="#E9A23B" />
          <span>{product.rating || '4.8'}</span>
          <span className="market-review-count">
            ({product.reviews || 24} reviews)
          </span>
        </div>

        <h3>{product.name}</h3>

        <p className="market-product-vendor">
          By {product.vendor || 'Mali Nursery'}
        </p>

        <div className="market-product-bottom">
          <div className="market-product-price">
            <span>Rs. {Number(product.price).toLocaleString('en-PK')}</span>
          </div>

          <button
            className="market-add-cart-btn"
            onClick={() => onAddToCart(product)}
          >
            <ShoppingCart size={17} />
            Add
          </button>
        </div>

      </div>
    </div>
  );
}

export default ProductCard;

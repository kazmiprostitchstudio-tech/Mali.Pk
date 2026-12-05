
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowLeft, Plus, Minus } from 'lucide-react';

import MarketplaceNavbar from '../../marketplace/MarketplaceNavbar';
import MarketplaceFooter from '../../marketplace/MarketplaceFooter';

import './Cart.css';

function Cart() {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const savedCart = JSON.parse(
      localStorage.getItem('maliCart') || '[]'
    );

    setCart(savedCart);
  }, []);

  const updateCart = (updatedCart) => {
    setCart(updatedCart);
    localStorage.setItem('maliCart', JSON.stringify(updatedCart));
  };

  const increaseQuantity = (id) => {
    const updatedCart = cart.map((item) =>
      item.id === id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    );

    updateCart(updatedCart);
  };

  const decreaseQuantity = (id) => {
    const updatedCart = cart.map((item) =>
      item.id === id
        ? { ...item, quantity: Math.max(1, item.quantity - 1) }
        : item
    );

    updateCart(updatedCart);
  };

  const removeProduct = (id) => {
    const updatedCart = cart.filter(
      (item) => item.id !== id
    );

    updateCart(updatedCart);
  };

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const delivery = subtotal > 0 ? 200 : 0;
  const total = subtotal + delivery;

  const handleCheckout = () => {
    const user = JSON.parse(
      localStorage.getItem('maliUser') || 'null'
    );

    if (!user || user.role !== 'customer') {
      alert('Please login with your customer account to place an order.');
      navigate('/login');
      return;
    }

    alert('Your cart is ready! Order placement will be connected with the backend by Member 3.');
  };

  return (
    <>
      <MarketplaceNavbar />

      <main className="market-cart-page">

        <div className="market-cart-heading">
          <span>YOUR SHOPPING BAG</span>
          <h1>Shopping Cart</h1>
          <p>Review your selected plants before checkout.</p>
        </div>

        {cart.length === 0 ? (

          <div className="market-empty-cart">
            <ShoppingBag size={55} />
            <h2>Your Cart is Empty</h2>
            <p>You haven't added any plants to your cart yet.</p>

            <Link to="/marketplace">
              <ArrowLeft size={17} />
              Continue Shopping
            </Link>
          </div>

        ) : (

          <div className="market-cart-container">

            <div className="market-cart-items">

              <div className="market-cart-table-heading">
                <span>Product</span>
                <span>Price</span>
                <span>Quantity</span>
                <span>Total</span>
              </div>

              {cart.map((item) => (

                <div className="market-cart-item" key={item.id}>

                  <div className="market-cart-product">
                    <img src={item.image} alt={item.name} />

                    <div>
                      <h3>{item.name}</h3>
                      <p>{item.vendor}</p>

                      <button
                        className="market-remove-mobile"
                        onClick={() => removeProduct(item.id)}
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="market-cart-price">
                    Rs. {item.price.toLocaleString('en-PK')}
                  </div>

                  <div className="market-cart-quantity">
                    <button onClick={() => decreaseQuantity(item.id)}>
                      <Minus size={14} />
                    </button>

                    <span>{item.quantity}</span>

                    <button onClick={() => increaseQuantity(item.id)}>
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="market-cart-total">
                    Rs. {(item.price * item.quantity).toLocaleString('en-PK')}

                    <button
                      className="market-remove-desktop"
                      onClick={() => removeProduct(item.id)}
                      title="Remove product"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                </div>

              ))}

              <Link to="/marketplace" className="market-continue-shopping">
                <ArrowLeft size={17} />
                Continue Shopping
              </Link>

            </div>

            {/* Order Summary */}

            <div className="market-cart-summary">

              <h2>Order Summary</h2>

              <div className="market-summary-row">
                <span>Subtotal</span>
                <strong>Rs. {subtotal.toLocaleString('en-PK')}</strong>
              </div>

              <div className="market-summary-row">
                <span>Delivery Charges</span>
                <strong>Rs. {delivery.toLocaleString('en-PK')}</strong>
              </div>

              <div className="market-summary-total">
                <span>Total</span>
                <strong>Rs. {total.toLocaleString('en-PK')}</strong>
              </div>

              <button
                className="market-checkout-btn"
                onClick={handleCheckout}
              >
                Proceed to Checkout
              </button>

              <p className="market-cart-note">
                Customer login is required to place an order.
              </p>

            </div>

          </div>

        )}

      </main>

      <MarketplaceFooter />
    </>
  );
}

export default Cart;

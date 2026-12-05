
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiUser,
  FiMail,
  FiLock,
  FiArrowRight,
  FiFeather
} from 'react-icons/fi';

import './Register.css';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'customer',
    password: '',
    confirmPassword: ''
  });

  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setMessage('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setMessage('Password must be at least 6 characters.');
      return;
    }

    setMessage(
      'Your registration form is ready. Account creation is not connected yet.'
    );
  };

  return (
    <div className="register-page">
      <div className="register-container">

        <div className="register-side">

          <Link to="/" className="register-logo">
            <FiFeather />
            <span>Mali<span>.pk</span></span>
          </Link>

          <div className="register-side-content">
            <span>JOIN THE MALI COMMUNITY</span>

            <h1>
              Let's grow something beautiful together.
            </h1>

            <p>
              Create your Mali.pk account and connect with gardening
              professionals, plant experts and nature lovers.
            </p>
          </div>

          <div className="register-side-bottom">
            <span>GROW WITH NATURE. GROW WITH MALI.</span>
          </div>

        </div>

        <div className="register-form-section">

          <Link to="/" className="register-back">
            Back to Home
          </Link>

          <div className="register-form-content">

            <span className="register-tag">GET STARTED</span>

            <h2>Create Your Account</h2>

            <p className="register-description">
              Join Mali.pk and start your gardening journey.
            </p>

            <form onSubmit={handleSubmit}>

              <div className="register-input-group">
                <label>Full Name</label>

                <div className="register-input">
                  <FiUser />

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Email Address</label>

                <div className="register-input">
                  <FiMail />

                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Select Account Type</label>

                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value="customer">Customer</option>
                  <option value="gardener">Gardener</option>
                  <option value="nurseryvendor">Nursery Vendor</option>
                  <option value="plantdoctor">Plant Doctor</option>
                </select>
              </div>

              <div className="register-input-group">
                <label>Password</label>

                <div className="register-input">
                  <FiLock />

                  <input
                    type="password"
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Confirm Password</label>

                <div className="register-input">
                  <FiLock />

                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {message && (
                <p className="register-message">
                  {message}
                </p>
              )}

              <button type="submit" className="register-submit">
                Create Account
                <FiArrowRight />
              </button>

            </form>

            <div className="register-login">
              <p>
                Already have an account?
                {' '}
                <Link to="/login">Sign In</Link>
              </p>
            </div>

            <div className="register-terms">
              By continuing, you agree to Mali.pk's Terms & Privacy Policy.
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Register;

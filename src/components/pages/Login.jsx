
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  FiMail,
  FiLock,
  FiArrowRight,
  FiFeather,
  FiEye,
  FiEyeOff,
} from 'react-icons/fi';

import { useAuth } from '../../context/AuthContext';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loggedInUser = await login(email, password);

      if (loggedInUser.role === 'superadmin') {
        navigate('/admin-dashboard');
      } else if (loggedInUser.role === 'gardener') {
        navigate('/gardener-dashboard');
      } else if (loggedInUser.role === 'nurseryvendor') {
        navigate('/vendor-dashboard');
      } else if (loggedInUser.role === 'plantdoctor') {
        navigate('/doctor-dashboard');
      } else if (loggedInUser.role === 'customer') {
        navigate('/customer-dashboard');
      } else {
        setError('Dashboard access not configured.');
      }
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">

        <div className="login-brand">
          <Link to="/" className="login-logo">
            <FiFeather />
            <span>
              Mali<span>.pk</span>
            </span>
          </Link>

          <div className="login-image">
            <div className="login-image-content">
              <span>GROW WITH MALI</span>
              <h2>Everything your garden needs, in one place.</h2>
              <p>
                Connect with gardening experts and grow something beautiful.
              </p>
            </div>
          </div>
        </div>

        <div className="login-form-section">
          <Link to="/" className="login-back">
            Back to Home
          </Link>

          <div className="login-form-content">
            <span className="login-tag">DASHBOARD ACCESS</span>

            <h1>Welcome Back</h1>

            <p className="login-description">
              Sign in to access your Mali.pk dashboard.
            </p>

            <form onSubmit={handleLogin}>
              <div className="login-input-group">
                <label>Email Address</label>

                <div className="login-input">
                  <FiMail />

                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="login-input-group">
                <label>Password</label>

                <div className="login-input">
                  <FiLock />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    className="login-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              {error && <p className="login-error">{error}</p>}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
                {!loading && <FiArrowRight />}
              </button>
            </form>

            <div className="login-help">
              <p>Vendor Demo Credentials</p>
              <p>Email: vendor@mali.pk</p>
              <p>Password: Vendor123</p>
            </div>

            <div className="login-register-link">
              Don't have an account?
              <Link to="/register"> Create Account</Link>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;

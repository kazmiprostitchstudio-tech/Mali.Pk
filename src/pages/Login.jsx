
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import './Login.css';

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();

    const success = login(email, password);

    if (success) {
      navigate('/dashboard');
    } else {
      setError('Invalid email or password');
    }
  };

  return (
    <div className="login-main">
      <div className="login-container">

        {Array.from({ length: 50 }, (_, i) => (
          <span key={i} style={{ '--i': i }} />
        ))}

        <div className="login-box">
          <form onSubmit={handleLogin}>
            <h2>Admin Login</h2>

            <div className="login-input-box">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <label>Email Address</label>
            </div>

            <div className="login-input-box">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <label>Password</label>
            </div>

            {error && (
              <p style={{ color: 'red', textAlign: 'center' }}>
                {error}
              </p>
            )}

            <div className="login-forgot-pass">
              <a href="mailto:admin@mali.pk">
                Forgot Password?
              </a>
            </div>

            <button type="submit" className="login-btn">
              Login
            </button>

            <div className="login-signup-link">
              <p>Mali.pk Control Center</p>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}

export default Login;

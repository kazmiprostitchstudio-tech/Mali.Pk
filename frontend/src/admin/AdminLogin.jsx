
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowUpRight, FiLock, FiShield } from 'react-icons/fi';
import { useAuth } from '../context/authContext';
import { api, jsonBody } from '../lib/api';
import './AdminControlCenter.css';

function AdminLogin() {
  const navigate = useNavigate();
  const { user, loading, signIn, signOut } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    if (!loading && user?.role === 'admin') navigate('/admin', { replace: true });
  }, [loading, navigate, user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const signedInUser = await signIn({ email: email.trim(), password, rememberMe: true });
      if (signedInUser?.role !== 'admin') {
        await signOut();
        throw new Error('This account does not have Admin Control Center access.');
      }
      navigate('/admin', { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecovery = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const result = await api('/auth/forgot-password', {
        method: 'POST',
        body: jsonBody({ email: email.trim() })
      }, false);
      setNotice(result?.message || 'If an account exists for that email, a reset link has been sent.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-control-center">
      <div className="login-screen">
      <div className="login-decoration" aria-hidden="true">
        <span className="login-orbit orbit-one" />
        <span className="login-orbit orbit-two" />
        <div className="login-brand-mark">m<span>.</span></div>
        <p>Growing a greener tomorrow.</p>
      </div>
      <div className="login-panel">
        <div className="login-panel-content">
          <div className="login-mobile-brand">Mali<span>.pk</span></div>
          <div className="login-icon"><FiShield /></div>
          <p className="eyebrow">PRIVATE WORKSPACE</p>
          <h1>{recovery ? 'Reset your password' : 'Welcome back'}</h1>
          <p className="login-description">
            {recovery
              ? 'Enter your administrator email and we will send a secure reset link if the account is eligible.'
              : 'Sign in with your administrator account to manage the Mali.pk platform.'}
          </p>

          <form onSubmit={recovery ? handleRecovery : handleLogin}>
            <label className="field-label" htmlFor="admin-email">Admin email</label>
            <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />

            {!recovery && <>
              <label className="field-label password-label" htmlFor="admin-password">Password</label>
              <div className="password-field">
                <FiLock />
                <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
              </div>
            </>}

            {error && <p className="form-error" role="alert">{error}</p>}
            {notice && <p className="form-success" role="status">{notice}</p>}

            <button type="submit" className="login-btn" disabled={submitting}>
              {submitting ? 'Please wait…' : recovery ? 'Send reset link' : 'Admin Login'}
              {!submitting && <FiArrowUpRight />}
            </button>
          </form>

          <button type="button" className="recovery-link" onClick={() => { setRecovery((value) => !value); setError(''); setNotice(''); }}>
            {recovery ? 'Return to sign in' : 'Forgot your password?'}
          </button>
          <div className="login-security-note"><FiShield /> Access is restricted to provisioned admin accounts.</div>
        </div>
      </div>
      </div>
    </div>
  );
}

export default AdminLogin;

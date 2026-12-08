import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiLock, FiShield } from 'react-icons/fi';
import { api, jsonBody } from '../services/api';

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await api('/auth/reset-password', {
        method: 'POST',
        body: jsonBody({ token, password })
      }, false);
      setNotice('Password updated. You can now sign in with your new password.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="reset-screen">
      <section className="reset-card">
        <div className="login-icon"><FiShield /></div>
        <p className="eyebrow">SECURE ACCOUNT RECOVERY</p>
        <h1>Choose a new password</h1>
        <p className="login-description">Use at least 8 characters. Your reset link can only be used once.</p>
        {!token ? <p className="form-error" role="alert">This reset link is missing its token.</p> : (
          <form onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="new-password">New password</label>
            <div className="password-field"><FiLock /><input id="new-password" type="password" autoComplete="new-password" minLength="8" required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
            <label className="field-label password-label" htmlFor="confirm-password">Confirm password</label>
            <input id="confirm-password" type="password" autoComplete="new-password" minLength="8" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
            {error && <p className="form-error" role="alert">{error}</p>}
            {notice && <p className="form-success" role="status">{notice}</p>}
            <button type="submit" className="login-btn" disabled={submitting || Boolean(notice)}>{submitting ? 'Updating…' : 'Update password'}</button>
          </form>
        )}
        {notice && <Link className="reset-login-link" to="/login">Go to admin sign in</Link>}
      </section>
    </main>
  );
}

export default ResetPassword;

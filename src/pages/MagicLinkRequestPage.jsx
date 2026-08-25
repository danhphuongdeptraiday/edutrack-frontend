import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function MagicLinkRequestPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.post('/auth/magic-link/request', { email }, { auth: false });
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Log in with an email link</h1>
        {error && <p className="error-banner">{error}</p>}
        {sent ? (
          <p className="success-banner">
            If that email has an account, a login link has been sent. Check your inbox.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <label>
              Email
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <button type="submit" disabled={submitting}>
              {submitting ? 'Sending...' : 'Send login link'}
            </button>
          </form>
        )}
        <p className="muted" style={{ marginTop: '1rem' }}>
          <Link to="/login">Back to password login</Link>
        </p>
      </div>
    </div>
  );
}

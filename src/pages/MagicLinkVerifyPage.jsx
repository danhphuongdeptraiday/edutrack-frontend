import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function MagicLinkVerifyPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState(null);
  const attempted = useRef(false);

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setError('Missing login token.');
      return;
    }
    if (attempted.current) return;
    attempted.current = true;

    api
      .post('/auth/magic-link/verify', { token }, { auth: false })
      .then((result) => {
        login(result);
        navigate('/');
      })
      .catch((err) => setError(err.message));
  }, [searchParams, login, navigate]);

  return (
    <div className="container">
      <div className="card">
        <h1>Logging you in...</h1>
        {error ? (
          <>
            <p className="error-banner">{error}</p>
            <p className="muted">
              <Link to="/magic-link">Request a new login link</Link>
            </p>
          </>
        ) : (
          <p className="muted">One moment...</p>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function JoinClassPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ name: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Missing invite token.');
      return;
    }
    api
      .get(`/auth/class-invite/${token}`)
      .then(setPreview)
      .catch((err) => setError(err.message));
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await api.post(`/auth/class-invite/${token}/accept`, form, { auth: false });
      login(result);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Join a class</h1>
        {error && <p className="error-banner">{error}</p>}
        {preview && (
          <>
            <p>
              <strong>{preview.teacherName}</strong> invited <strong>{preview.email}</strong> to join{' '}
              <strong>{preview.className}</strong>. Create your account to accept.
            </p>
            <form onSubmit={handleSubmit}>
              <label>
                Your name
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label>
                Choose a password
                <input
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </label>
              <button type="submit" disabled={submitting}>
                {submitting ? 'Joining...' : 'Create account & join'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

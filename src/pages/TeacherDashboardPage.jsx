import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { TopNav } from '../components/TopNav.jsx';

export default function TeacherDashboardPage() {
  const [classes, setClasses] = useState(null);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);

  function refresh() {
    api.get('/classes').then(setClasses).catch((err) => setError(err.message));
  }

  useEffect(refresh, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      await api.post('/classes', { name: newName });
      setNewName('');
      refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  return (
    <>
      <TopNav />
      <div className="container">
        <h1>Your classes</h1>
        {error && <p className="error-banner">{error}</p>}

        <div className="card">
          <h2>Create a class</h2>
          <form onSubmit={handleCreate} style={{ flexDirection: 'row' }}>
            <input
              placeholder="Class name"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" disabled={creating}>
              {creating ? 'Creating...' : 'Create'}
            </button>
          </form>
        </div>

        <div className="card">
          {classes === null && <p className="muted">Loading...</p>}
          {classes?.length === 0 && <p className="muted">No classes yet — create one above.</p>}
          {classes?.map((cls) => (
            <div className="list-item" key={cls.id}>
              <span>{cls.name}</span>
              <Link to={`/teacher/classes/${cls.id}`}>Manage →</Link>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

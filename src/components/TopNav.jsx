import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function TopNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="top-nav">
      <Link to="/" className="brand">
        EduTrack
      </Link>
      {user && (
        <div className="row">
          <span className="muted">
            {user.name} · {user.role.toLowerCase()}
          </span>
          <button
            className="secondary"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Log out
          </button>
        </div>
      )}
    </nav>
  );
}

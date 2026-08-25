import { createContext, useContext, useEffect, useState } from 'react';
import { api, setAuthToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('edutrack_token');
    if (!token) {
      setLoading(false);
      return;
    }
    setAuthToken(token);
    api
      .get('/auth/me')
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('edutrack_token');
        setAuthToken(null);
      })
      .finally(() => setLoading(false));
  }, []);

  function login({ user, token }) {
    localStorage.setItem('edutrack_token', token);
    setAuthToken(token);
    setUser(user);
  }

  function logout() {
    localStorage.removeItem('edutrack_token');
    setAuthToken(null);
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('cinebook_token'));
  const [loading, setLoading] = useState(true);

  // On mount: rehydrate from localStorage, then verify token is still valid
  useEffect(() => {
    const storedToken = localStorage.getItem('cinebook_token');
    const storedUser = localStorage.getItem('cinebook_user');

    if (storedToken && storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;

      // Silently verify token is still valid with the server
      axios.get('/api/auth/me')
        .then(({ data }) => {
          // Refresh stored user in case role/data changed
          setUser(data.user);
          localStorage.setItem('cinebook_user', JSON.stringify(data.user));
        })
        .catch(() => {
          // Token expired or invalid — force logout
          _clearSession();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []); // eslint-disable-line

  const _persist = (data) => {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('cinebook_token', data.token);
    localStorage.setItem('cinebook_user', JSON.stringify(data.user));
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
  };

  const _clearSession = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('cinebook_token');
    localStorage.removeItem('cinebook_user');
    delete axios.defaults.headers.common['Authorization'];
  };

  // User login — rejects admin accounts
  const login = async (email, password) => {
    const { data } = await axios.post('/api/auth/login', { email, password });
    _persist(data);
    return data;
  };

  // Admin login — rejects non-admin accounts
  const adminLogin = async (email, password) => {
    const { data } = await axios.post('/api/auth/admin/login', { email, password });
    _persist(data);
    return data;
  };

  // User signup
  const signup = async (name, email, password) => {
    const { data } = await axios.post('/api/auth/signup', { name, email, password });
    _persist(data);
    return data;
  };

  // Admin signup — requires secret key
  const adminSignup = async (name, email, password, adminSecret) => {
    const { data } = await axios.post('/api/auth/admin/signup', { name, email, password, adminSecret });
    _persist(data);
    return data;
  };

  const logout = () => _clearSession();

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{
      user, token, loading, isAdmin,
      login, adminLogin, signup, adminSignup, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

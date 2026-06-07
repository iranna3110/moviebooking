import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      // If it's an admin trying the wrong portal, give a helpful redirect hint
      if (msg.toLowerCase().includes('admin')) {
        setError('This is the user login. Admin accounts must use the Admin Portal.');
      } else {
        setError(msg);
      }
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at 50% 0%, rgba(232,184,109,0.06) 0%, transparent 60%)',
      padding: '40px 24px',
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 48, color: 'var(--accent)', letterSpacing: 2, marginBottom: 6 }}>
            Welcome Back
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>Sign in to book your tickets</p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {error && (
            <div style={{ background: 'rgba(232,93,93,0.1)', border: '1px solid rgba(232,93,93,0.3)', borderRadius: 8, padding: '11px 14px', marginBottom: 18 }}>
              <p style={{ color: 'var(--red)', fontSize: 13, marginBottom: error.includes('Admin Portal') ? 8 : 0 }}>{error}</p>
              {error.includes('Admin Portal') && (
                <Link to="/admin/login" style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>
                  Go to Admin Login →
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="input-group">
              <label>Email</label>
              <input type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="input-group">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} placeholder="••••••••"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  style={{ width: '100%', paddingRight: 44 }} required />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', fontSize: 15 }}>{showPw ? '🙈' : '👁️'}</button>
              </div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading}
              style={{ marginTop: 4, padding: '14px', fontSize: 16 }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text2)', fontSize: 14 }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: 'var(--accent)', fontWeight: 500 }}>Sign up</Link>
        </p>

        {/* Admin portal link */}
        <div style={{ textAlign: 'center', marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
          <p style={{ fontSize: 13, color: 'var(--text3)' }}>
            Are you an admin?{' '}
            <Link to="/admin/login" style={{ color: 'var(--text2)', fontWeight: 500 }}>Admin Portal →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

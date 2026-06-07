import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const { adminLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(form.email, form.password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    }
    setLoading(false);
  };

  const inp = {
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10, color: 'var(--text)', fontFamily: 'DM Sans', fontSize: 15,
    padding: '13px 16px', outline: 'none', width: '100%', transition: 'border-color 0.2s',
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', background: 'var(--bg)',
      backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(232,93,93,0.07) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(232,184,109,0.05) 0%, transparent 50%)',
    }}>
      {/* Left panel — branding */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '60px 64px', background: 'linear-gradient(135deg, rgba(232,93,93,0.06) 0%, transparent 60%)',
        borderRight: '1px solid var(--border)',
        '@media (max-width: 768px)': { display: 'none' },
      }}>
        <div style={{ maxWidth: 400 }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: 48, color: 'var(--accent)', letterSpacing: 3, marginBottom: 4 }}>
            CineBook
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(232,93,93,0.1)', border: '1px solid rgba(232,93,93,0.25)', borderRadius: 6, padding: '4px 12px', marginBottom: 40 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--red)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>🛡️ Admin Portal</span>
          </div>
          <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 36, letterSpacing: 1, marginBottom: 16, lineHeight: 1.1 }}>
            Manage Your<br />
            <span style={{ color: 'var(--accent)' }}>Cinema Empire</span>
          </h2>
          <p style={{ color: 'var(--text2)', fontSize: 15, lineHeight: 1.7, marginBottom: 40 }}>
            Full control over movies, theaters, shows, and bookings — all in one place.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { icon: '🎬', text: 'Add & manage movies with showtime scheduling' },
              { icon: '🏛️', text: 'Configure theaters with custom seat categories' },
              { icon: '📊', text: 'Monitor bookings and revenue in real-time' },
            ].map(({ icon, text }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(232,184,109,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{icon}</span>
                <span style={{ color: 'var(--text2)', fontSize: 14 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — login form */}
      <div style={{
        width: '100%', maxWidth: 480,
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '40px 48px',
      }}>
        <div style={{ marginBottom: 40 }}>
          {/* Mobile logo */}
          <div style={{ fontFamily: 'Bebas Neue', fontSize: 28, color: 'var(--accent)', letterSpacing: 2, marginBottom: 8, display: 'none' }}>CineBook</div>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 40, letterSpacing: 2, marginBottom: 6 }}>
            Admin <span style={{ color: 'var(--red)' }}>Sign In</span>
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>
            Restricted to authorized administrators only.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Error banner */}
          {error && (
            <div style={{
              background: 'rgba(232,93,93,0.1)', border: '1px solid rgba(232,93,93,0.3)',
              borderRadius: 8, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span style={{ fontSize: 18 }}>⚠️</span>
              <span style={{ color: 'var(--red)', fontSize: 14 }}>{error}</span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Admin Email
            </label>
            <input
              style={inp} type="email" placeholder="admin@cinebook.com"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              onFocus={e => e.target.style.borderColor = 'var(--red)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              required autoFocus
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                style={{ ...inp, paddingRight: 48 }} type={showPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                onFocus={e => e.target.style.borderColor = 'var(--red)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                required
              />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{
                position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', fontSize: 16,
              }}>{showPw ? '🙈' : '👁️'}</button>
            </div>
          </div>

          <button type="submit" disabled={loading} style={{
            marginTop: 4, padding: '14px', fontSize: 16, fontWeight: 600,
            background: loading ? 'rgba(232,93,93,0.5)' : 'var(--red)',
            color: 'white', border: 'none', borderRadius: 10, cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'DM Sans', transition: 'all 0.2s', letterSpacing: '0.01em',
          }}>
            {loading ? 'Authenticating...' : 'Sign In to Admin Panel'}
          </button>
        </form>

        <div style={{ marginTop: 32, paddingTop: 24, borderTop: '1px solid var(--border)' }}>
          <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 12 }}>
            Don't have an admin account?{' '}
            <Link to="/admin/signup" style={{ color: 'var(--accent)', fontWeight: 500 }}>
              Register with secret key →
            </Link>
          </p>
          <p style={{ fontSize: 13, color: 'var(--text3)' }}>
            Looking for the user site?{' '}
            <Link to="/" style={{ color: 'var(--text2)' }}>Back to CineBook →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

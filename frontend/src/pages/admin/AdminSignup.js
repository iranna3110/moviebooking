import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminSignup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', adminSecret: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [success, setSuccess] = useState(false);
  const { adminSignup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }

    setLoading(true);
    try {
      await adminSignup(form.name, form.email, form.password, form.adminSecret);
      setSuccess(true);
      setTimeout(() => navigate('/admin', { replace: true }), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  const inp = {
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10, color: 'var(--text)', fontFamily: 'DM Sans', fontSize: 14,
    padding: '12px 14px', outline: 'none', width: '100%', transition: 'border-color 0.2s',
  };

  if (success) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
          <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 36, color: '#4ade80', letterSpacing: 2 }}>Admin Account Created!</h2>
          <p style={{ color: 'var(--text2)', marginTop: 8 }}>Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
      backgroundImage: 'radial-gradient(ellipse at 50% 0%, rgba(232,93,93,0.08) 0%, transparent 60%)',
      padding: '40px 24px',
    }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: 32, color: 'var(--accent)', letterSpacing: 2, marginBottom: 8 }}>CineBook</div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(232,93,93,0.1)', border: '1px solid rgba(232,93,93,0.25)', borderRadius: 6, padding: '4px 12px', marginBottom: 20 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--red)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>🛡️ Admin Registration</span>
          </div>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 38, letterSpacing: 2, marginBottom: 6 }}>
            Create Admin <span style={{ color: 'var(--red)' }}>Account</span>
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 13 }}>Requires a valid admin secret key to proceed</p>
        </div>

        {/* Form card */}
        <div style={{ background: 'var(--card)', border: '1px solid rgba(232,93,93,0.15)', borderRadius: 14, padding: '28px 28px' }}>
          {error && (
            <div style={{ background: 'rgba(232,93,93,0.1)', border: '1px solid rgba(232,93,93,0.3)', borderRadius: 8, padding: '11px 14px', marginBottom: 18, display: 'flex', gap: 8, alignItems: 'center' }}>
              <span>⚠️</span>
              <span style={{ color: 'var(--red)', fontSize: 13 }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Full Name', key: 'name', type: 'text', placeholder: 'Admin Name' },
              { label: 'Email Address', key: 'email', type: 'email', placeholder: 'admin@cinebook.com' },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <label style={{ fontSize: 11, color: 'var(--text2)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{label}</label>
                <input style={inp} type={type} placeholder={placeholder}
                  value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                  onFocus={e => e.target.style.borderColor = 'var(--red)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  required />
              </div>
            ))}

            {/* Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label style={{ fontSize: 11, color: 'var(--text2)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input style={{ ...inp, paddingRight: 44 }} type={showPw ? 'text' : 'password'}
                  placeholder="Min. 6 characters"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  onFocus={e => e.target.style.borderColor = 'var(--red)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  required minLength={6} />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', fontSize: 15 }}>{showPw ? '🙈' : '👁️'}</button>
              </div>
            </div>

            {/* Confirm Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label style={{ fontSize: 11, color: 'var(--text2)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Confirm Password</label>
              <input style={{ ...inp, borderColor: form.confirmPassword && form.confirmPassword !== form.password ? 'rgba(232,93,93,0.5)' : undefined }}
                type="password" placeholder="Re-enter password"
                value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                onFocus={e => { if (!form.confirmPassword || form.confirmPassword === form.password) e.target.style.borderColor = 'var(--red)'; }}
                onBlur={e => e.target.style.borderColor = form.confirmPassword && form.confirmPassword !== form.password ? 'rgba(232,93,93,0.5)' : 'rgba(255,255,255,0.1)'}
                required />
            </div>

            {/* Admin Secret */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label style={{ fontSize: 11, color: 'var(--text2)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Admin Secret Key</label>
              <div style={{ position: 'relative' }}>
                <input style={{ ...inp, paddingRight: 44 }} type={showSecret ? 'text' : 'password'}
                  placeholder="Enter secret key"
                  value={form.adminSecret} onChange={e => setForm({ ...form, adminSecret: e.target.value })}
                  onFocus={e => e.target.style.borderColor = 'var(--red)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  required />
                <button type="button" onClick={() => setShowSecret(!showSecret)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', fontSize: 15 }}>{showSecret ? '🙈' : '👁️'}</button>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>
                Default key:{' '}
                <code style={{ background: 'var(--bg3)', padding: '1px 6px', borderRadius: 4, color: 'var(--accent)', fontSize: 12 }}>cinebook_admin_2024</code>
                {' '}(set in backend <code style={{ color: 'var(--text3)' }}>.env</code>)
              </div>
            </div>

            <button type="submit" disabled={loading} style={{
              marginTop: 6, padding: '13px', fontSize: 15, fontWeight: 600,
              background: loading ? 'rgba(232,93,93,0.5)' : 'var(--red)',
              color: 'white', border: 'none', borderRadius: 10, cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'DM Sans', transition: 'all 0.2s',
            }}>
              {loading ? 'Creating Account...' : 'Create Admin Account'}
            </button>
          </form>
        </div>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--text3)' }}>
          Already have an admin account?{' '}
          <Link to="/admin/login" style={{ color: 'var(--accent)', fontWeight: 500 }}>Sign in →</Link>
          <span style={{ margin: '0 8px' }}>·</span>
          <Link to="/" style={{ color: 'var(--text3)' }}>User site</Link>
        </div>
      </div>
    </div>
  );
}

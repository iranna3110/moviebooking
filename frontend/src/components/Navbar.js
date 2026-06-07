import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu on outside click
  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav style={{
      background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      position: 'sticky', top: 0, zIndex: 100, padding: '0 24px',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link to="/">
          <span style={{ fontFamily: 'Bebas Neue', fontSize: 28, color: 'var(--accent)', letterSpacing: 2 }}>CineBook</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {user ? (
            <>
              <Link to="/my-bookings">
                <button className="btn btn-ghost" style={{ padding: '8px 16px', fontSize: 14 }}>My Tickets</button>
              </Link>
              <div style={{ position: 'relative' }} ref={menuRef}>
                <button className="btn btn-ghost" style={{ padding: '8px 12px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}
                  onClick={() => setMenuOpen(!menuOpen)}>
                  <span style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--accent)', color: '#0a0a0f', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>
                    {user.name[0].toUpperCase()}
                  </span>
                  <span style={{ maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name.split(' ')[0]}</span>
                </button>
                {menuOpen && (
                  <div style={{ position: 'absolute', right: 0, top: '110%', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, padding: 8, minWidth: 180, boxShadow: 'var(--shadow)', zIndex: 200 }}>
                    <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{user.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }}>{user.email}</div>
                    </div>
                    <button onClick={() => { navigate('/my-bookings'); setMenuOpen(false); }} style={{ width: '100%', background: 'none', border: 'none', color: 'var(--text2)', padding: '9px 12px', textAlign: 'left', cursor: 'pointer', fontSize: 14, borderRadius: 6, fontFamily: 'DM Sans' }}>
                      🎟️ My Bookings
                    </button>
                    <button onClick={handleLogout} style={{ width: '100%', background: 'none', border: 'none', color: 'var(--red)', padding: '9px 12px', textAlign: 'left', cursor: 'pointer', fontSize: 14, borderRadius: 6, fontFamily: 'DM Sans' }}>
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login">
                <button className="btn btn-ghost" style={{ padding: '8px 20px', fontSize: 14 }}>Login</button>
              </Link>
              <Link to="/signup">
                <button className="btn btn-primary" style={{ padding: '8px 20px', fontSize: 14 }}>Sign Up</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

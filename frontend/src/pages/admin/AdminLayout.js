import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/admin',          icon: '▦',  label: 'Dashboard',  end: true },
  { to: '/admin/movies',   icon: '🎬', label: 'Movies' },
  { to: '/admin/theaters', icon: '🏛️', label: 'Theaters' },
  { to: '/admin/shows',    icon: '🗓️', label: 'Shows' },
  { to: '/admin/bookings', icon: '🎟️', label: 'Bookings' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside style={{
        width: collapsed ? 64 : 224,
        background: 'var(--bg2)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        transition: 'width 0.25s ease',
        flexShrink: 0, position: 'sticky', top: 0, height: '100vh', overflow: 'hidden',
      }}>
        {/* Logo row */}
        <div style={{ padding: collapsed ? '18px 8px' : '18px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', gap: 8 }}>
          {!collapsed && (
            <div>
              <div style={{ fontFamily: 'Bebas Neue', fontSize: 22, color: 'var(--accent)', letterSpacing: 2, lineHeight: 1 }}>CineBook</div>
              <div style={{ marginTop: 3, display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--red)', background: 'rgba(232,93,93,0.1)', border: '1px solid rgba(232,93,93,0.22)', padding: '2px 7px', borderRadius: 4 }}>
                🛡️ Admin Panel
              </div>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text2)', cursor: 'pointer', padding: '5px 9px', fontSize: 14, flexShrink: 0 }}>
            {collapsed ? '›' : '‹'}
          </button>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV.map(({ to, icon, label, end }) => (
            <NavLink key={to} to={to} end={end} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: collapsed ? '11px 0' : '10px 12px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              borderRadius: 8, textDecoration: 'none', transition: 'all 0.15s',
              background: isActive ? 'rgba(232,184,109,0.12)' : 'transparent',
              color: isActive ? 'var(--accent)' : 'var(--text2)',
              borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
              fontSize: 14, fontWeight: isActive ? 600 : 400,
            })}>
              <span style={{ fontSize: 17, flexShrink: 0 }}>{icon}</span>
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User card + logout */}
        <div style={{ padding: collapsed ? '10px 8px' : '10px 10px', borderTop: '1px solid var(--border)' }}>
          {!collapsed && (
            <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 12px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0 }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ overflow: 'hidden', flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
                <div style={{ fontSize: 11, color: 'var(--red)', fontWeight: 600, marginTop: 1 }}>● Administrator</div>
              </div>
            </div>
          )}
          <button onClick={handleLogout} title="Sign out" style={{
            width: '100%', background: 'rgba(232,93,93,0.08)', border: '1px solid rgba(232,93,93,0.2)',
            borderRadius: 7, color: 'var(--red)', cursor: 'pointer', padding: collapsed ? '9px 0' : '9px 0',
            fontFamily: 'DM Sans', fontSize: 13, fontWeight: 500,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            transition: 'background 0.15s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(232,93,93,0.15)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(232,93,93,0.08)'}
          >
            <span style={{ fontSize: 16 }}>⏏</span>
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* ── Main content ─────────────────────────────────────────── */}
      <main style={{ flex: 1, overflow: 'auto', minWidth: 0 }}>
        <Outlet />
      </main>
    </div>
  );
}

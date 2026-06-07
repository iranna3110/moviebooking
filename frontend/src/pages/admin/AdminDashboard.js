import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const StatCard = ({ icon, label, value, sub, color, to }) => (
  <Link to={to || '#'} style={{ textDecoration: 'none' }}>
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12,
      padding: '20px 24px', cursor: to ? 'pointer' : 'default',
      transition: 'border-color 0.2s, transform 0.2s',
    }}
      onMouseEnter={e => { if (to) { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; }}}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 8 }}>{label}</div>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: 36, letterSpacing: 1, color, lineHeight: 1 }}>{value}</div>
          {sub && <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 6 }}>{sub}</div>}
        </div>
        <div style={{
          width: 48, height: 48, borderRadius: 10, fontSize: 22,
          background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>{icon}</div>
      </div>
    </div>
  </Link>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get('/api/movies/admin/stats'),
      axios.get('/api/bookings/all'),
    ]).then(([statsRes, bookingsRes]) => {
      setStats(statsRes.data);
      setRecentBookings(bookingsRes.data.slice(0, 8));
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div style={{ padding: '32px 32px 64px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 40, letterSpacing: 2, marginBottom: 4 }}>
          Dashboard <span style={{ color: 'var(--accent)' }}>Overview</span>
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 14 }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 36 }}>
        <StatCard icon="🎬" label="Total Movies"   value={stats?.totalMovies ?? 0}   color="var(--accent)" to="/admin/movies" />
        <StatCard icon="🏛️" label="Theaters"       value={stats?.totalTheaters ?? 0} color="#60a5fa"       to="/admin/theaters" />
        <StatCard icon="🗓️" label="Active Shows"   value={stats?.totalShows ?? 0}    color="#a78bfa"       to="/admin/shows" />
        <StatCard icon="🎟️" label="Bookings"       value={stats?.totalBookings ?? 0} color="#4ade80"       to="/admin/bookings" />
        <StatCard icon="💰" label="Revenue"
          value={`₹${((stats?.totalRevenue ?? 0)/1000).toFixed(1)}K`}
          sub={`${stats?.totalBookings ?? 0} confirmed bookings`}
          color="#f472b6" />
      </div>

      {/* Reseed Shows */}
      <div style={{ marginBottom: 28, background: 'var(--card)', border: '1px solid rgba(232,184,109,0.2)', borderRadius: 12, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontWeight: 600, marginBottom: 2 }}>🔄 Show Scheduling</div>
          <div style={{ fontSize: 13, color: 'var(--text2)' }}>If shows are not appearing for users, refresh all show dates for the next 7 days</div>
        </div>
        <button className="btn btn-ghost" style={{ padding: '9px 18px', fontSize: 13, borderColor: 'rgba(232,184,109,0.3)', color: 'var(--accent)', flexShrink: 0 }}
          onClick={async () => {
            try {
              const { data } = await axios.post('/api/shows/admin/reseed');
              alert(data.message);
              window.location.reload();
            } catch(e) {
              alert('Reseed failed: ' + (e.response?.data?.message || e.message));
            }
          }}>
          Refresh Show Dates
        </button>
      </div>

      {/* Recent Bookings */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 24, letterSpacing: 1, color: 'var(--accent)' }}>Recent Bookings</h2>
          <Link to="/admin/bookings" style={{ fontSize: 13, color: 'var(--text2)' }}>View all →</Link>
        </div>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
          {recentBookings.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)' }}>No bookings yet</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Booking ID', 'User', 'Movie', 'Theater', 'Date & Time', 'Seats', 'Amount', 'Status'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--text3)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b, i) => (
                  <tr key={b._id} style={{ borderBottom: i < recentBookings.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', color: 'var(--accent)', fontSize: 12 }}>{b.bookingId}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 500 }}>{b.user?.name}</div>
                      <div style={{ color: 'var(--text3)', fontSize: 11 }}>{b.user?.email}</div>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text)' }}>{b.movie?.title}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{b.theater?.name || '—'}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)', whiteSpace: 'nowrap' }}>{b.showDate} · {b.showTime}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{b.seats?.join(', ')}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--accent)', fontWeight: 600 }}>₹{b.totalAmount}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                        textTransform: 'uppercase', letterSpacing: '0.05em',
                        background: b.status === 'confirmed' ? 'rgba(74,222,128,0.12)' : 'rgba(232,93,93,0.12)',
                        color: b.status === 'confirmed' ? '#4ade80' : 'var(--red)',
                        border: '1px solid ' + (b.status === 'confirmed' ? 'rgba(74,222,128,0.3)' : 'rgba(232,93,93,0.3)'),
                      }}>{b.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

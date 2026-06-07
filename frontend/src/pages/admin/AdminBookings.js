import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Toast from '../../components/Toast';
import PosterImage from '../../components/PosterImage';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    axios.get('/api/bookings/all')
      .then(({ data }) => { setBookings(data); })
      .catch(() => setToast({ message: 'Failed to load bookings', type: 'error' }))
      .finally(() => setLoading(false));
  }, []);

  const filtered = bookings.filter(b => {
    const matchSearch = !search ||
      b.bookingId?.toLowerCase().includes(search.toLowerCase()) ||
      b.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
      b.movie?.title?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalRevenue = filtered.filter(b => b.status === 'confirmed').reduce((s, b) => s + b.totalAmount, 0);

  return (
    <div style={{ padding: '32px 32px 64px' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 38, letterSpacing: 2, marginBottom: 4 }}>
          Bookings <span style={{ color: 'var(--accent)' }}>Overview</span>
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 13 }}>
          {filtered.length} bookings · Revenue: <strong style={{ color: 'var(--accent)' }}>₹{totalRevenue.toLocaleString()}</strong>
        </p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 320 }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontSize: 14 }}>🔍</span>
          <input placeholder="Search by ID, user, movie..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontFamily: 'DM Sans', fontSize: 13, padding: '9px 12px 9px 32px', outline: 'none' }} />
        </div>
        {['all', 'confirmed', 'cancelled'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)} className="btn" style={{
            padding: '8px 18px', fontSize: 13,
            background: statusFilter === s ? (s === 'confirmed' ? 'rgba(74,222,128,0.15)' : s === 'cancelled' ? 'rgba(232,93,93,0.15)' : 'rgba(232,184,109,0.15)') : 'var(--bg3)',
            color: statusFilter === s ? (s === 'confirmed' ? '#4ade80' : s === 'cancelled' ? 'var(--red)' : 'var(--accent)') : 'var(--text2)',
            border: '1px solid ' + (statusFilter === s ? (s === 'confirmed' ? 'rgba(74,222,128,0.3)' : s === 'cancelled' ? 'rgba(232,93,93,0.3)' : 'rgba(232,184,109,0.3)') : 'var(--border)'),
          }}>{s.charAt(0).toUpperCase() + s.slice(1)}</button>
        ))}
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div> : (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', overflowX: 'auto' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: 60, textAlign: 'center', color: 'var(--text3)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🎟️</div>
              <p>No bookings found</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 900 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Booking ID', 'User', 'Movie', 'Theater', 'Show', 'Seats', 'Amount', 'Status', 'Date'].map(h => (
                    <th key={h} style={{ padding: '12px 14px', textAlign: 'left', color: 'var(--text3)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, i) => (
                  <tr key={b._id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ fontFamily: 'monospace', color: 'var(--accent)', fontSize: 12 }}>{b.bookingId}</span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 500 }}>{b.user?.name}</div>
                      <div style={{ color: 'var(--text3)', fontSize: 11 }}>{b.user?.email}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <PosterImage src={b.movie?.poster} alt="" style={{ width: 24, height: 36, objectFit: 'cover', borderRadius: 3, flexShrink: 0 }} fallbackText="🎬" />
                        <span style={{ color: 'var(--text)' }}>{b.movie?.title}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--text2)' }}>
                      <div>{b.theater?.name || '—'}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{b.theater?.location}</div>
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--text2)', whiteSpace: 'nowrap' }}>
                      <div>{b.showDate}</div>
                      <div style={{ color: 'var(--accent)', fontSize: 12 }}>{b.showTime}</div>
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--text2)' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, maxWidth: 120 }}>
                        {b.seats?.map(s => (
                          <span key={s} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 3, padding: '1px 5px', fontSize: 11 }}>{s}</span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--accent)', fontWeight: 700 }}>₹{b.totalAmount}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{
                        padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, textTransform: 'uppercase',
                        background: b.status === 'confirmed' ? 'rgba(74,222,128,0.12)' : 'rgba(232,93,93,0.12)',
                        color: b.status === 'confirmed' ? '#4ade80' : 'var(--red)',
                        border: '1px solid ' + (b.status === 'confirmed' ? 'rgba(74,222,128,0.3)' : 'rgba(232,93,93,0.3)'),
                      }}>{b.status}</span>
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--text3)', fontSize: 12, whiteSpace: 'nowrap' }}>
                      {new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

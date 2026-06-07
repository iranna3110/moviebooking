import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Toast from '../../components/Toast';
import PosterImage from '../../components/PosterImage';

export default function AdminShows() {
  const [shows, setShows] = useState([]);
  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [filters, setFilters] = useState({ movieId: '', theaterId: '', date: '' });

  useEffect(() => {
    Promise.all([
      axios.get('/api/movies'),
      axios.get('/api/theaters'),
    ]).then(([m, t]) => { setMovies(m.data); setTheaters(t.data); });
    fetchShows();
  }, []);

  const fetchShows = async (f = {}) => {
    setLoading(true);
    try {
      const params = {};
      if (f.movieId) params.movieId = f.movieId;
      if (f.theaterId) params.theaterId = f.theaterId;
      if (f.date) params.date = f.date;
      const { data } = await axios.get('/api/shows', { params });
      setShows(data);
    } catch { setToast({ message: 'Failed to load shows', type: 'error' }); }
    setLoading(false);
  };

  const applyFilters = (newFilters) => {
    const f = { ...filters, ...newFilters };
    setFilters(f);
    fetchShows(f);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/shows/${id}`);
      setShows(p => p.filter(s => s._id !== id));
      setDeleteTarget(null);
      setToast({ message: 'Show deleted', type: 'success' });
    } catch { setToast({ message: 'Delete failed', type: 'error' }); }
  };

  const inp = { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontFamily: 'DM Sans', fontSize: 13, padding: '9px 12px', outline: 'none' };
  const formatBadge = { '2D': '#a3a3a3', '3D': '#60a5fa', 'IMAX': '#e8b86d', '4DX': '#f472b6', 'Dolby': '#a78bfa' };

  return (
    <div style={{ padding: '32px 32px 64px' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {deleteTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, backdropFilter: 'blur(4px)' }}>
          <div className="card" style={{ padding: 32, maxWidth: 360, width: '90%', textAlign: 'center' }}>
            <div style={{ fontSize: 44, marginBottom: 14 }}>🗓️</div>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 26, marginBottom: 8 }}>Delete Show?</h3>
            <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24 }}>
              {deleteTarget.movie?.title} · {deleteTarget.date} {deleteTarget.time}
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)} style={{ flex: 1 }}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteTarget._id)} style={{ flex: 1 }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 38, letterSpacing: 2 }}>
            Shows <span style={{ color: 'var(--accent)' }}>Management</span>
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 13 }}>{shows.length} shows found</p>
        </div>
        <Link to="/admin/shows/new">
          <button className="btn btn-primary" style={{ padding: '11px 22px' }}>+ Schedule Show</button>
        </Link>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <select style={inp} value={filters.movieId} onChange={e => applyFilters({ movieId: e.target.value })}>
          <option value="">All Movies</option>
          {movies.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
        </select>
        <select style={inp} value={filters.theaterId} onChange={e => applyFilters({ theaterId: e.target.value })}>
          <option value="">All Theaters</option>
          {theaters.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
        <input type="date" style={inp} value={filters.date} onChange={e => applyFilters({ date: e.target.value })} />
        <button className="btn btn-ghost" onClick={() => { setFilters({ movieId: '', theaterId: '', date: '' }); fetchShows({}); }} style={{ padding: '9px 16px', fontSize: 13 }}>Clear</button>
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div> : (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
          {shows.length === 0 ? (
            <div style={{ padding: 60, textAlign: 'center', color: 'var(--text3)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🗓️</div>
              <p style={{ marginBottom: 20 }}>No shows scheduled</p>
              <Link to="/admin/shows/new"><button className="btn btn-primary">Schedule First Show</button></Link>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Movie', 'Theater', 'Date', 'Time', 'Screen', 'Format', 'Booked / Total', 'Price', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--text3)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shows.map((show, i) => {
                  const pct = Math.round((show.bookedSeats?.length / show.totalSeats) * 100) || 0;
                  return (
                    <tr key={show._id} style={{ borderBottom: i < shows.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <PosterImage src={show.movie?.poster} alt="" style={{ width: 28, height: 42, objectFit: 'cover', borderRadius: 3, flexShrink: 0 }} fallbackText="🎬" />
                          <span style={{ fontWeight: 500, color: 'var(--text)' }}>{show.movie?.title}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>
                        <div>{show.theater?.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text3)' }}>{show.theater?.location}</div>
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--text2)', whiteSpace: 'nowrap' }}>{show.date}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--accent)', fontWeight: 600, whiteSpace: 'nowrap' }}>{show.time}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--text2)', textAlign: 'center' }}>#{show.screen}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, background: `${formatBadge[show.format]}20`, color: formatBadge[show.format] || 'var(--text2)' }}>
                          {show.format}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ flex: 1, height: 4, background: 'var(--bg3)', borderRadius: 2, minWidth: 60 }}>
                            <div style={{ height: '100%', width: `${pct}%`, background: pct > 80 ? 'var(--red)' : pct > 50 ? 'var(--accent)' : '#4ade80', borderRadius: 2, transition: 'width 0.3s' }} />
                          </div>
                          <span style={{ color: 'var(--text2)', fontSize: 12, whiteSpace: 'nowrap' }}>
                            {show.bookedSeats?.length}/{show.totalSeats}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--accent)', fontWeight: 600 }}>₹{show.basePrice}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Link to={`/admin/shows/edit/${show._id}`}>
                            <button className="btn btn-ghost" style={{ padding: '5px 12px', fontSize: 12 }}>Edit</button>
                          </Link>
                          <button className="btn btn-danger" onClick={() => setDeleteTarget(show)} style={{ padding: '5px 12px', fontSize: 12 }}>Del</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

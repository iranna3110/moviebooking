import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Toast from '../../components/Toast';
import PosterImage from '../../components/PosterImage';

export default function AdminMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchMovies(); }, []);

  const fetchMovies = async () => {
    try {
      const { data } = await axios.get('/api/movies');
      setMovies(data);
    } catch { setToast({ message: 'Failed to load movies', type: 'error' }); }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/movies/${id}`);
      setMovies(p => p.filter(m => m._id !== id));
      setDeleteTarget(null);
      setToast({ message: 'Movie deleted', type: 'success' });
    } catch { setToast({ message: 'Delete failed', type: 'error' }); }
  };

  const filtered = movies.filter(m => m.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ padding: '32px 32px 64px' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* Delete Modal */}
      {deleteTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, backdropFilter: 'blur(4px)' }}>
          <div className="card" style={{ padding: 32, maxWidth: 380, width: '90%', textAlign: 'center' }}>
            <div style={{ fontSize: 44, marginBottom: 14 }}>🗑️</div>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 26, marginBottom: 8 }}>Delete Movie?</h3>
            <p style={{ color: 'var(--text2)', marginBottom: 6 }}>"{deleteTarget.title}"</p>
            <p style={{ color: 'var(--text3)', fontSize: 13, marginBottom: 24 }}>All associated shows will also be removed.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)} style={{ flex: 1 }}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteTarget._id)} style={{ flex: 1 }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 38, letterSpacing: 2 }}>
            Movies <span style={{ color: 'var(--accent)' }}>Management</span>
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 13 }}>{movies.length} movies in database</p>
        </div>
        <Link to="/admin/movies/new">
          <button className="btn btn-primary" style={{ padding: '11px 22px' }}>+ Add Movie</button>
        </Link>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: 360, marginBottom: 20 }}>
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }}>🔍</span>
        <input
          placeholder="Search movies..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontFamily: 'DM Sans', fontSize: 14, padding: '10px 14px 10px 36px', outline: 'none' }}
        />
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div> : (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: 60, textAlign: 'center', color: 'var(--text3)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🎬</div>
              <p>No movies found</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Movie', 'Genre', 'Duration', 'Language', 'Rating', 'Seats', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--text3)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((movie, i) => (
                  <tr key={movie._id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <PosterImage src={movie.poster} alt="" style={{ width: 36, height: 54, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
                          fallbackText="🎬" />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text)' }}>{movie.title}</div>
                          <div style={{ color: 'var(--text3)', fontSize: 11 }}>{movie.releaseDate}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {movie.genre?.slice(0,2).map(g => <span key={g} className="badge badge-gold" style={{ fontSize: 10 }}>{g}</span>)}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{movie.duration} min</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{movie.language}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ color: 'var(--accent)', fontWeight: 600 }}>★ {movie.rating}</span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{movie.totalSeats}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Link to={`/admin/movies/edit/${movie._id}`}>
                          <button className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: 12 }}>Edit</button>
                        </Link>
                        <button className="btn btn-danger" onClick={() => setDeleteTarget(movie)} style={{ padding: '6px 14px', fontSize: 12 }}>Delete</button>
                      </div>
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

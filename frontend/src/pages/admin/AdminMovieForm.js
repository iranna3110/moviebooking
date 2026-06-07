import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Toast from '../../components/Toast';
import PosterImage from '../../components/PosterImage';

const GENRES_LIST = ['Action', 'Drama', 'Sci-Fi', 'Thriller', 'Romance', 'Mystery', 'Adventure', 'Cyberpunk', 'Superhero', 'Comedy', 'Horror', 'Animation'];
const LANGUAGES = ['English', 'Hindi', 'Tamil', 'Telugu', 'Bengali', 'Kannada', 'Malayalam'];

const TIMES = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '1:30 PM', '2:00 PM',
  '3:00 PM', '4:00 PM', '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM',
  '7:30 PM', '8:00 PM', '9:00 PM', '9:30 PM', '10:30 PM', '11:00 PM'];

const empty = {
  title: '', genre: [], duration: '', rating: '', description: '',
  poster: '', language: 'English', releaseDate: '', cast: '',
  totalSeats: '120', showtimeTimes: ['10:00 AM', '2:00 PM', '6:00 PM', '9:30 PM'],
};

export default function MovieForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    axios.get(`/api/movies/${id}`).then(({ data }) => {
      setForm({
        title: data.title || '',
        genre: data.genre || [],
        duration: String(data.duration || ''),
        rating: String(data.rating || ''),
        description: data.description || '',
        poster: data.poster || '',
        language: data.language || 'English',
        releaseDate: data.releaseDate || '',
        cast: Array.isArray(data.cast) ? data.cast.join(', ') : (data.cast || ''),
        totalSeats: String(data.totalSeats || '120'),
        showtimeTimes: data.showtimes?.[0]?.times || ['10:00 AM', '2:00 PM', '6:00 PM', '9:30 PM'],
      });
      setLoading(false);
    }).catch(() => { setToast({ message: 'Failed to load movie', type: 'error' }); setLoading(false); });
  }, [id, isEdit]);

  const toggleGenre = (g) => {
    setForm(f => ({
      ...f,
      genre: f.genre.includes(g) ? f.genre.filter(x => x !== g) : [...f.genre, g]
    }));
  };

  const toggleTime = (t) => {
    setForm(f => ({
      ...f,
      showtimeTimes: f.showtimeTimes.includes(t)
        ? f.showtimeTimes.filter(x => x !== t)
        : [...f.showtimeTimes, t]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.duration) {
      setToast({ message: 'Title and duration are required', type: 'error' });
      return;
    }
    if (form.showtimeTimes.length === 0) {
      setToast({ message: 'Select at least one showtime', type: 'error' });
      return;
    }

    setSaving(true);
    try {
      const today = new Date();
      const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        return d.toISOString().split('T')[0];
      });

      const payload = {
        title: form.title,
        genre: form.genre,
        duration: Number(form.duration),
        rating: Number(form.rating) || 0,
        description: form.description,
        poster: form.poster,
        language: form.language,
        releaseDate: form.releaseDate,
        cast: form.cast,
        totalSeats: Number(form.totalSeats) || 120,
        showtimes: dates.map(d => ({ date: d, times: form.showtimeTimes })),
      };

      if (isEdit) {
        await axios.put(`/api/movies/${id}`, payload);
        setToast({ message: 'Movie updated!', type: 'success' });
        setTimeout(() => navigate('/admin/movies'), 1200);
      } else {
        await axios.post('/api/movies', payload);
        setToast({ message: 'Movie added!', type: 'success' });
        setTimeout(() => navigate('/admin/movies'), 1200);
      }
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to save', type: 'error' });
    }
    setSaving(false);
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const inputStyle = {
    background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8,
    color: 'var(--text)', fontFamily: 'DM Sans', fontSize: 15,
    padding: '11px 14px', outline: 'none', width: '100%',
    transition: 'border-color 0.2s',
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', padding: '32px 24px 64px' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div className="container" style={{ maxWidth: 760 }}>
        <div style={{ marginBottom: 28 }}>
          <button onClick={() => navigate('/admin/movies')} style={{
            background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer',
            fontSize: 14, fontFamily: 'DM Sans', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14,
          }}>← Back to Dashboard</button>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 40, letterSpacing: 2 }}>
            {isEdit ? 'Edit' : 'Add New'} <span style={{ color: 'var(--accent)' }}>Movie</span>
          </h1>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Basic Info */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 20, letterSpacing: 1, marginBottom: 20, color: 'var(--accent)' }}>
              Basic Info
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ gridColumn: '1/-1' }} className="input-group">
                <label>Movie Title *</label>
                <input style={inputStyle} type="text" placeholder="Enter movie title"
                  value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} required />
              </div>
              <div className="input-group">
                <label>Duration (minutes) *</label>
                <input style={inputStyle} type="number" placeholder="e.g. 130"
                  value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} required />
              </div>
              <div className="input-group">
                <label>Rating (0–10)</label>
                <input style={inputStyle} type="number" step="0.1" min="0" max="10" placeholder="e.g. 8.5"
                  value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div className="input-group">
                <label>Language</label>
                <select style={inputStyle} value={form.language}
                  onChange={e => setForm({ ...form, language: e.target.value })}>
                  {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Release Date</label>
                <input style={inputStyle} type="date" value={form.releaseDate}
                  onChange={e => setForm({ ...form, releaseDate: e.target.value })}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div className="input-group">
                <label>Total Seats</label>
                <input style={inputStyle} type="number" min="1" max="500" placeholder="120"
                  value={form.totalSeats} onChange={e => setForm({ ...form, totalSeats: e.target.value })}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div style={{ gridColumn: '1/-1' }} className="input-group">
                <label>Poster URL</label>
                <input style={inputStyle} type="url" placeholder="https://..."
                  value={form.poster} onChange={e => setForm({ ...form, poster: e.target.value })}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                {form.poster && (() => {
                  let isBlocked = false;
                  try {
                    const h = new URL(form.poster).hostname.toLowerCase();
                    isBlocked = ['shopify','tallengestore','shutterstock','gettyimages','alamy','istockphoto','flickr','pinimg'].some(d => h.includes(d));
                  } catch {}
                  return (
                    <div style={{ marginTop: 8 }}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <PosterImage
                          src={form.poster}
                          alt="preview"
                          fallbackText={form.title}
                          style={{ height: 90, width: 60, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)', flexShrink: 0 }}
                        />
                        <div style={{ fontSize: 12 }}>
                          {isBlocked
                            ? <span style={{ color: '#f59e0b' }}>⚠️ This domain blocks direct image links. The image will be served via our proxy — preview may take a moment.</span>
                            : <span style={{ color: '#4ade80' }}>✓ Image URL looks good</span>
                          }
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
              <div style={{ gridColumn: '1/-1' }} className="input-group">
                <label>Description</label>
                <textarea style={{ ...inputStyle, minHeight: 90, resize: 'vertical' }}
                  placeholder="Movie description..."
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div style={{ gridColumn: '1/-1' }} className="input-group">
                <label>Cast (comma-separated)</label>
                <input style={inputStyle} type="text" placeholder="Actor 1, Actor 2, Actor 3"
                  value={form.cast} onChange={e => setForm({ ...form, cast: e.target.value })}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
            </div>
          </div>

          {/* Genre */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 20, letterSpacing: 1, marginBottom: 16, color: 'var(--accent)' }}>
              Genre {form.genre.length > 0 && <span style={{ color: 'var(--text2)', fontSize: 14 }}>({form.genre.join(', ')})</span>}
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {GENRES_LIST.map(g => {
                const active = form.genre.includes(g);
                return (
                  <button key={g} type="button" onClick={() => toggleGenre(g)}
                    style={{
                      padding: '7px 16px', borderRadius: 20, cursor: 'pointer',
                      border: '1px solid ' + (active ? 'var(--accent)' : 'var(--border)'),
                      background: active ? 'rgba(232,184,109,0.15)' : 'var(--bg3)',
                      color: active ? 'var(--accent)' : 'var(--text2)',
                      fontFamily: 'DM Sans', fontSize: 13, transition: 'all 0.15s',
                    }}>
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Showtimes */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 20, letterSpacing: 1, marginBottom: 6, color: 'var(--accent)' }}>
              Daily Showtimes
            </h3>
            <p style={{ color: 'var(--text3)', fontSize: 13, marginBottom: 16 }}>
              Selected times will be applied to all 7 upcoming days automatically
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {TIMES.map(t => {
                const active = form.showtimeTimes.includes(t);
                return (
                  <button key={t} type="button" onClick={() => toggleTime(t)}
                    style={{
                      padding: '7px 14px', borderRadius: 8, cursor: 'pointer',
                      border: '1px solid ' + (active ? 'var(--accent)' : 'var(--border)'),
                      background: active ? 'rgba(232,184,109,0.15)' : 'var(--bg3)',
                      color: active ? 'var(--accent)' : 'var(--text2)',
                      fontFamily: 'DM Sans', fontSize: 13, transition: 'all 0.15s',
                    }}>
                    {t}
                  </button>
                );
              })}
            </div>
            {form.showtimeTimes.length > 0 && (
              <p style={{ marginTop: 12, fontSize: 13, color: 'var(--text2)' }}>
                ✓ {form.showtimeTimes.length} showtime{form.showtimeTimes.length > 1 ? 's' : ''} selected
              </p>
            )}
          </div>

          {/* Submit */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/admin/movies')}
              style={{ padding: '13px 28px' }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}
              style={{ padding: '13px 36px', fontSize: 15, minWidth: 160 }}>
              {saving ? 'Saving...' : isEdit ? 'Update Movie' : 'Add Movie'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

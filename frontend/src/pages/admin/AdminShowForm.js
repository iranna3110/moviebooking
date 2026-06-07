import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Toast from '../../components/Toast';

const TIMES = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','1:00 PM','1:30 PM','2:00 PM',
  '3:00 PM','4:00 PM','5:00 PM','5:30 PM','6:00 PM','6:30 PM','7:00 PM',
  '7:30 PM','8:00 PM','9:00 PM','9:30 PM','10:30 PM','11:00 PM'];
const FORMATS = ['2D','3D','IMAX','4DX','Dolby'];
const LANGUAGES = ['English','Hindi','Tamil','Telugu','Bengali','Kannada','Malayalam'];

export default function AdminShowForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [form, setForm] = useState({
    movie: '', theater: '', date: new Date().toISOString().split('T')[0],
    time: '10:00 AM', screen: '1', language: 'English', format: '2D', basePrice: '250',
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([axios.get('/api/movies'), axios.get('/api/theaters')]).then(([m, t]) => {
      setMovies(m.data); setTheaters(t.data);
      if (!isEdit && m.data.length) setForm(f => ({ ...f, movie: m.data[0]._id }));
      if (!isEdit && t.data.length) setForm(f => ({ ...f, theater: t.data[0]._id }));
      setLoading(false);
    });

    if (isEdit) {
      axios.get(`/api/shows/${id}`).then(({ data }) => {
        setForm({
          movie: data.movie?._id || '',
          theater: data.theater?._id || '',
          date: data.date || '',
          time: data.time || '10:00 AM',
          screen: String(data.screen || 1),
          language: data.language || 'English',
          format: data.format || '2D',
          basePrice: String(data.basePrice || 250),
        });
      });
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, screen: Number(form.screen), basePrice: Number(form.basePrice) };
      if (isEdit) await axios.put(`/api/shows/${id}`, payload);
      else await axios.post('/api/shows', payload);
      setToast({ message: `Show ${isEdit ? 'updated' : 'scheduled'}!`, type: 'success' });
      setTimeout(() => navigate('/admin/shows'), 1000);
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Save failed', type: 'error' });
    }
    setSaving(false);
  };

  const inp = { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontFamily: 'DM Sans', fontSize: 14, padding: '11px 12px', outline: 'none', width: '100%' };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const selTheater = theaters.find(t => t._id === form.theater);

  return (
    <div style={{ padding: '32px 32px 64px' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div style={{ maxWidth: 680 }}>
        <button onClick={() => navigate('/admin/shows')} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: 14, fontFamily: 'DM Sans', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>← Shows</button>
        <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 38, letterSpacing: 2, marginBottom: 28 }}>
          {isEdit ? 'Edit' : 'Schedule'} <span style={{ color: 'var(--accent)' }}>Show</span>
        </h1>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 20, color: 'var(--accent)', marginBottom: 20 }}>Show Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="input-group" style={{ gridColumn: '1/-1' }}>
                <label>Movie *</label>
                <select style={inp} value={form.movie} onChange={e => setForm(f => ({ ...f, movie: e.target.value }))} required>
                  <option value="">Select Movie</option>
                  {movies.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
                </select>
              </div>
              <div className="input-group" style={{ gridColumn: '1/-1' }}>
                <label>Theater *</label>
                <select style={inp} value={form.theater} onChange={e => setForm(f => ({ ...f, theater: e.target.value }))} required>
                  <option value="">Select Theater</option>
                  {theaters.map(t => <option key={t._id} value={t._id}>{t.name} — {t.location}</option>)}
                </select>
              </div>

              {selTheater && (
                <div style={{ gridColumn: '1/-1' }}>
                  <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text2)' }}>
                    📍 {selTheater.address || selTheater.location} · {selTheater.screens} screens · {selTheater.totalSeats} seats
                  </div>
                </div>
              )}

              <div className="input-group">
                <label>Date *</label>
                <input style={inp} type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div className="input-group">
                <label>Time *</label>
                <select style={inp} value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} required>
                  {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Screen Number</label>
                <input style={inp} type="number" min="1" max={selTheater?.screens || 10} value={form.screen}
                  onChange={e => setForm(f => ({ ...f, screen: e.target.value }))}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div className="input-group">
                <label>Base Price (₹)</label>
                <input style={inp} type="number" min="1" value={form.basePrice}
                  onChange={e => setForm(f => ({ ...f, basePrice: e.target.value }))}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div className="input-group">
                <label>Language</label>
                <select style={inp} value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
                  {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Format</label>
                <select style={inp} value={form.format} onChange={e => setForm(f => ({ ...f, format: e.target.value }))}>
                  {FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/admin/shows')} style={{ padding: '12px 28px' }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving} style={{ padding: '12px 36px', minWidth: 180 }}>
              {saving ? 'Saving...' : isEdit ? 'Update Show' : 'Schedule Show'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

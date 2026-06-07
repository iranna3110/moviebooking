import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Toast from '../../components/Toast';

const AMENITIES_LIST = ['IMAX', 'Dolby Atmos', 'Dolby Digital', '4K Laser', '3D', '4DX', 'ScreenX',
  'Recliner Seats', 'D-Box Motion Seats', 'Luxury Seating', 'Premium F&B', 'Bar & Lounge',
  'Fine Dining', 'Valet Parking', 'Gourmet Cafe', 'Kids Zone'];

const CAT_COLORS = { Recliner: '#e8b86d', VIP: '#e8b86d', Platinum: '#e8b86d', Gold: '#60a5fa', Luxe: '#e8b86d', Silver: '#a3a3a3', Standard: '#a3a3a3' };

const emptyForm = {
  name: '', location: '', city: '', address: '',
  screens: '1', rows: '8', seatsPerRow: '15',
  amenities: [],
  seatCategories: [
    { name: 'Gold', rows: 'A,B,C', price: '350', color: '#60a5fa' },
    { name: 'Silver', rows: 'D,E,F,G,H', price: '220', color: '#a3a3a3' },
  ],
};

export default function AdminTheaterForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    axios.get(`/api/theaters/${id}`).then(({ data }) => {
      setForm({
        name: data.name || '', location: data.location || '',
        city: data.city || '', address: data.address || '',
        screens: String(data.screens || 1),
        rows: String(data.rows || 8),
        seatsPerRow: String(data.seatsPerRow || 15),
        amenities: data.amenities || [],
        seatCategories: (data.seatCategories || []).map(c => ({
          name: c.name, rows: Array.isArray(c.rows) ? c.rows.join(',') : c.rows,
          price: String(c.price), color: c.color || '#a3a3a3',
        })),
      });
      setLoading(false);
    }).catch(() => { setToast({ message: 'Failed to load theater', type: 'error' }); setLoading(false); });
  }, [id, isEdit]);

  const toggleAmenity = (a) => setForm(f => ({
    ...f, amenities: f.amenities.includes(a) ? f.amenities.filter(x => x !== a) : [...f.amenities, a]
  }));

  const updateCat = (i, field, val) => {
    const cats = [...form.seatCategories];
    cats[i] = { ...cats[i], [field]: val };
    if (field === 'name') cats[i].color = CAT_COLORS[val] || '#a3a3a3';
    setForm(f => ({ ...f, seatCategories: cats }));
  };

  const addCat = () => setForm(f => ({
    ...f, seatCategories: [...f.seatCategories, { name: 'Standard', rows: '', price: '200', color: '#a3a3a3' }]
  }));

  const removeCat = (i) => setForm(f => ({ ...f, seatCategories: f.seatCategories.filter((_, j) => j !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        screens: Number(form.screens),
        rows: Number(form.rows),
        seatsPerRow: Number(form.seatsPerRow),
        totalSeats: Number(form.rows) * Number(form.seatsPerRow),
        seatCategories: form.seatCategories.map(c => ({
          name: c.name,
          rows: c.rows.split(',').map(r => r.trim()).filter(Boolean),
          price: Number(c.price),
          color: c.color,
        })),
      };
      if (isEdit) await axios.put(`/api/theaters/${id}`, payload);
      else await axios.post('/api/theaters', payload);
      setToast({ message: `Theater ${isEdit ? 'updated' : 'created'}!`, type: 'success' });
      setTimeout(() => navigate('/admin/theaters'), 1000);
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Save failed', type: 'error' });
    }
    setSaving(false);
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const inp = {
    background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8,
    color: 'var(--text)', fontFamily: 'DM Sans', fontSize: 14,
    padding: '10px 12px', outline: 'none', width: '100%',
  };

  return (
    <div style={{ padding: '32px 32px 64px' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div style={{ maxWidth: 720 }}>
        <button onClick={() => navigate('/admin/theaters')} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: 14, fontFamily: 'DM Sans', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>← Theaters</button>
        <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 38, letterSpacing: 2, marginBottom: 28 }}>
          {isEdit ? 'Edit' : 'Add New'} <span style={{ color: 'var(--accent)' }}>Theater</span>
        </h1>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Basic Info */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 20, color: 'var(--accent)', marginBottom: 18 }}>Basic Info</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                { label: 'Theater Name *', key: 'name', col: '1/-1', placeholder: 'e.g. PVR IMAX Nexus' },
                { label: 'Location / Area *', key: 'location', placeholder: 'e.g. Koramangala' },
                { label: 'City *', key: 'city', placeholder: 'e.g. Bengaluru' },
                { label: 'Full Address', key: 'address', col: '1/-1', placeholder: 'Street, landmark...' },
              ].map(({ label, key, col, placeholder }) => (
                <div key={key} className="input-group" style={{ gridColumn: col }}>
                  <label>{label}</label>
                  <input style={inp} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder} required={label.includes('*')}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
              ))}
              {[
                { label: 'Number of Screens', key: 'screens', type: 'number', min: 1 },
                { label: 'Seat Rows', key: 'rows', type: 'number', min: 1 },
                { label: 'Seats Per Row', key: 'seatsPerRow', type: 'number', min: 1 },
              ].map(({ label, key, type, min }) => (
                <div key={key} className="input-group">
                  <label>{label}</label>
                  <input style={inp} type={type} min={min} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
              ))}
              <div style={{ gridColumn: '1/-1' }}>
                <div style={{ fontSize: 13, color: 'var(--text2)', background: 'var(--bg3)', borderRadius: 8, padding: '10px 14px' }}>
                  Total Seats: <strong style={{ color: 'var(--accent)', fontSize: 16 }}>{Number(form.rows) * Number(form.seatsPerRow)}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Seat Categories */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 20, color: 'var(--accent)' }}>Seat Categories</h3>
              <button type="button" className="btn btn-ghost" onClick={addCat} style={{ padding: '6px 14px', fontSize: 13 }}>+ Add</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {form.seatCategories.map((cat, i) => (
                <div key={i} style={{ background: 'var(--bg3)', borderRadius: 10, padding: '14px 16px', border: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 120px' }} className="input-group">
                    <label>Category Name</label>
                    <input style={inp} value={cat.name} onChange={e => updateCat(i, 'name', e.target.value)} placeholder="Gold" />
                  </div>
                  <div style={{ flex: '2 1 160px' }} className="input-group">
                    <label>Rows (comma-separated)</label>
                    <input style={inp} value={cat.rows} onChange={e => updateCat(i, 'rows', e.target.value)} placeholder="A,B,C" />
                  </div>
                  <div style={{ flex: '1 1 100px' }} className="input-group">
                    <label>Price (₹)</label>
                    <input style={inp} type="number" value={cat.price} onChange={e => updateCat(i, 'price', e.target.value)} placeholder="350" />
                  </div>
                  <div style={{ flex: '0 0 40px' }} className="input-group">
                    <label>Color</label>
                    <input type="color" value={cat.color} onChange={e => updateCat(i, 'color', e.target.value)}
                      style={{ width: 40, height: 38, padding: 2, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer' }} />
                  </div>
                  <button type="button" onClick={() => removeCat(i)} style={{ background: 'rgba(232,93,93,0.1)', border: '1px solid rgba(232,93,93,0.3)', borderRadius: 7, color: 'var(--red)', cursor: 'pointer', padding: '8px 12px', fontFamily: 'DM Sans', marginBottom: 0, alignSelf: 'flex-end' }}>✕</button>
                </div>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 20, color: 'var(--accent)', marginBottom: 16 }}>Amenities</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {AMENITIES_LIST.map(a => {
                const active = form.amenities.includes(a);
                return (
                  <button key={a} type="button" onClick={() => toggleAmenity(a)} style={{
                    padding: '7px 14px', borderRadius: 20, cursor: 'pointer', fontFamily: 'DM Sans', fontSize: 13,
                    border: '1px solid ' + (active ? 'var(--accent)' : 'var(--border)'),
                    background: active ? 'rgba(232,184,109,0.15)' : 'var(--bg3)',
                    color: active ? 'var(--accent)' : 'var(--text2)', transition: 'all 0.15s',
                  }}>{a}</button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/admin/theaters')} style={{ padding: '12px 28px' }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving} style={{ padding: '12px 36px', minWidth: 160 }}>
              {saving ? 'Saving...' : isEdit ? 'Update Theater' : 'Create Theater'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

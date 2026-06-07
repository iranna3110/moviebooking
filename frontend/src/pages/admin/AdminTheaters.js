import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Toast from '../../components/Toast';
import PosterImage from '../../components/PosterImage';

export default function AdminTheaters() {
  const [theaters, setTheaters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => { fetchTheaters(); }, []);

  const fetchTheaters = async () => {
    try {
      const { data } = await axios.get('/api/theaters');
      setTheaters(data);
    } catch { setToast({ message: 'Failed to load theaters', type: 'error' }); }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/theaters/${id}`);
      setTheaters(p => p.filter(t => t._id !== id));
      setDeleteTarget(null);
      setToast({ message: 'Theater deleted', type: 'success' });
    } catch { setToast({ message: 'Delete failed', type: 'error' }); }
  };

  return (
    <div style={{ padding: '32px 32px 64px' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {deleteTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, backdropFilter: 'blur(4px)' }}>
          <div className="card" style={{ padding: 32, maxWidth: 380, width: '90%', textAlign: 'center' }}>
            <div style={{ fontSize: 44, marginBottom: 14 }}>🏛️</div>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 26, marginBottom: 8 }}>Delete Theater?</h3>
            <p style={{ color: 'var(--text2)', marginBottom: 6 }}>"{deleteTarget.name}"</p>
            <p style={{ color: 'var(--text3)', fontSize: 13, marginBottom: 24 }}>All associated shows will be removed.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)} style={{ flex: 1 }}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteTarget._id)} style={{ flex: 1 }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 38, letterSpacing: 2 }}>
            Theaters <span style={{ color: 'var(--accent)' }}>Management</span>
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 13 }}>{theaters.length} theaters registered</p>
        </div>
        <Link to="/admin/theaters/new">
          <button className="btn btn-primary" style={{ padding: '11px 22px' }}>+ Add Theater</button>
        </Link>
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {theaters.map(theater => (
            <div key={theater._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {/* Header */}
              <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 20, letterSpacing: 1, marginBottom: 2 }}>{theater.name}</h3>
                    <div style={{ fontSize: 13, color: 'var(--text2)' }}>📍 {theater.location}, {theater.city}</div>
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
                    background: theater.isActive ? 'rgba(74,222,128,0.12)' : 'rgba(232,93,93,0.12)',
                    color: theater.isActive ? '#4ade80' : 'var(--red)',
                    border: '1px solid ' + (theater.isActive ? 'rgba(74,222,128,0.3)' : 'rgba(232,93,93,0.3)'),
                    textTransform: 'uppercase', letterSpacing: '0.06em',
                  }}>{theater.isActive ? 'Active' : 'Inactive'}</span>
                </div>
              </div>

              {/* Details */}
              <div style={{ padding: '14px 20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 14 }}>
                  {[
                    { label: 'Screens', value: theater.screens },
                    { label: 'Total Seats', value: theater.totalSeats },
                    { label: 'Rows', value: `${theater.rows}×${theater.seatsPerRow}` },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ background: 'var(--bg3)', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                      <div style={{ fontFamily: 'Bebas Neue', fontSize: 20, color: 'var(--accent)' }}>{value}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{label}</div>
                    </div>
                  ))}
                </div>

                {/* Seat Categories */}
                {theater.seatCategories?.length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Seat Categories</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {theater.seatCategories.map(cat => (
                        <div key={cat.name} style={{
                          background: 'var(--bg3)', border: '1px solid var(--border)',
                          borderRadius: 6, padding: '4px 10px', fontSize: 12,
                        }}>
                          <span style={{ color: cat.color || 'var(--accent)', fontWeight: 600 }}>{cat.name}</span>
                          <span style={{ color: 'var(--text3)', marginLeft: 6 }}>₹{cat.price}</span>
                          <span style={{ color: 'var(--text3)', marginLeft: 4 }}>({cat.rows?.join(',')})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Amenities */}
                {theater.amenities?.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Amenities</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {theater.amenities.map(a => (
                        <span key={a} className="badge badge-grey" style={{ fontSize: 11 }}>{a}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8 }}>
                  <Link to={`/admin/theaters/edit/${theater._id}`} style={{ flex: 1 }}>
                    <button className="btn btn-ghost" style={{ width: '100%', padding: '8px', fontSize: 13 }}>Edit</button>
                  </Link>
                  <button className="btn btn-danger" onClick={() => setDeleteTarget(theater)} style={{ flex: 1, padding: '8px', fontSize: 13 }}>Delete</button>
                </div>
              </div>
            </div>
          ))}

          {theaters.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 60, color: 'var(--text3)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🏛️</div>
              <p style={{ marginBottom: 20 }}>No theaters yet</p>
              <Link to="/admin/theaters/new"><button className="btn btn-primary">Add First Theater</button></Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

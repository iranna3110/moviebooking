import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Toast from '../components/Toast';
import PosterImage from '../components/PosterImage';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/bookings/my')
      .then(({ data }) => { setBookings(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await axios.patch(`/api/bookings/${bookingId}/cancel`);
      setBookings(prev => prev.map(b =>
        b._id === bookingId ? { ...b, status: 'cancelled' } : b
      ));
      setToast({ message: 'Booking cancelled', type: 'success' });
    } catch {
      setToast({ message: 'Could not cancel booking', type: 'error' });
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', padding: '40px 24px 64px' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="container">
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 44, letterSpacing: 2, marginBottom: 6 }}>
            My <span style={{ color: 'var(--accent)' }}>Tickets</span>
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>
            {bookings.length} booking{bookings.length !== 1 ? 's' : ''} total
          </p>
        </div>

        {bookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🎟️</div>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 28, letterSpacing: 1, marginBottom: 8 }}>No Bookings Yet</h3>
            <p style={{ color: 'var(--text2)', marginBottom: 24 }}>Book your first movie ticket now!</p>
            <button className="btn btn-primary" onClick={() => navigate('/')} style={{ padding: '12px 32px' }}>
              Browse Movies
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {bookings.map(booking => (
              <div key={booking._id} className="card" style={{
                padding: 24, opacity: booking.status === 'cancelled' ? 0.6 : 1,
                transition: 'opacity 0.2s',
              }}>
                <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
                  {/* Poster */}
                  <PosterImage src={booking.movie?.poster} alt={booking.movie?.title} fallbackText={booking.movie?.title} style={{ width: 70, height: 105, objectFit: 'cover', borderRadius: 8, flexShrink: 0, border: '1px solid var(--border)' }} />{/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                      <div>
                        <h3 style={{
                          fontFamily: 'Bebas Neue', fontSize: 22, letterSpacing: 1, marginBottom: 4,
                        }}>{booking.movie?.title}</h3>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                          {booking.movie?.genre?.slice(0, 2).map(g => (
                            <span key={g} className="badge badge-grey" style={{ fontSize: 11 }}>{g}</span>
                          ))}
                        </div>
                      </div>
                      <span style={{
                        padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                        letterSpacing: '0.05em', textTransform: 'uppercase', flexShrink: 0,
                        background: booking.status === 'confirmed'
                          ? 'rgba(74,222,128,0.12)' : 'rgba(232,93,93,0.12)',
                        color: booking.status === 'confirmed' ? '#4ade80' : 'var(--red)',
                        border: '1px solid ' + (booking.status === 'confirmed' ? 'rgba(74,222,128,0.3)' : 'rgba(232,93,93,0.3)'),
                      }}>
                        {booking.status}
                      </span>
                    </div>

                    <div style={{
                      display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                      gap: 10, marginBottom: 16,
                    }}>
                      {[
                        ['📅 Date', booking.showDate],
                        ['🕐 Time', booking.showTime],
                        ['💺 Seats', booking.seats.join(', ')],
                        ['🎟️ Booking ID', booking.bookingId],
                        ['💰 Total', `₹${booking.totalAmount}`],
                      ].map(([label, value]) => (
                        <div key={label} style={{
                          background: 'var(--bg3)', borderRadius: 8, padding: '10px 12px',
                        }}>
                          <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 2 }}>{label}</div>
                          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{value}</div>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <button
                        className="btn btn-ghost"
                        onClick={() => navigate(`/movie/${booking.movie?._id}`)}
                        style={{ padding: '8px 16px', fontSize: 13 }}
                      >
                        View Movie
                      </button>
                      {booking.status === 'confirmed' && (
                        <button
                          className="btn btn-danger"
                          onClick={() => handleCancel(booking._id)}
                          style={{ padding: '8px 16px', fontSize: 13 }}
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

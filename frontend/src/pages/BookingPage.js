import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Toast from '../components/Toast';
import PosterImage from '../components/PosterImage';

const ALL_ROWS = ['A','B','C','D','E','F','G','H','I','J','K','L'];
const FORMAT_COLOR = {
  '2D': '#a3a3a3', '3D': '#60a5fa', 'IMAX': '#e8b86d', '4DX': '#f472b6', 'Dolby': '#a78bfa'
};

export default function BookingPage() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [booking, setBooking] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    axios.get(`/api/shows/${showId}`)
      .then(({ data }) => { setShow(data); setLoading(false); })
      .catch(() => {
        setToast({ message: 'Show not found', type: 'error' });
        setLoading(false);
      });
  }, [showId]);

  const getSeatCategory = (seat) => {
    const row = seat[0];
    const cats = show?.theater?.seatCategories || [];
    for (const cat of cats) {
      if (Array.isArray(cat.rows) && cat.rows.includes(row)) return cat;
    }
    return { name: 'Standard', price: show?.basePrice || 250, color: '#a3a3a3' };
  };

  const toggleSeat = (seatId) => {
    if (show.bookedSeats?.includes(seatId)) return;
    setSelectedSeats(prev =>
      prev.includes(seatId) ? prev.filter(s => s !== seatId) : [...prev, seatId]
    );
  };

  const totalAmount = selectedSeats.reduce((sum, s) => sum + getSeatCategory(s).price, 0);

  const handleConfirm = async () => {
    if (!selectedSeats.length) return;
    setBooking(true);
    try {
      const { data } = await axios.post('/api/bookings', { showId, seats: selectedSeats });
      setConfirmed(data);
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Booking failed. Please try again.', type: 'error' });
    }
    setBooking(false);
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  if (!show) return (
    <div className="loading-center">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>❌</div>
        <p style={{ color: 'var(--text2)' }}>Show not found</p>
        <button className="btn btn-ghost" onClick={() => navigate(-1)} style={{ marginTop: 16 }}>← Go Back</button>
      </div>
    </div>
  );

  // Derive seat layout from theater config or fallback
  const numRows = Math.max(show.theater?.rows || 8, 1);
  const numCols = Math.max(show.theater?.seatsPerRow || 15, 1);
  const rows = ALL_ROWS.slice(0, Math.min(numRows, ALL_ROWS.length));
  const cats = show.theater?.seatCategories || [];
  const bookedSeats = show.bookedSeats || [];
  const totalSeats = show.totalSeats || numRows * numCols;
  const availableSeats = totalSeats - bookedSeats.length;

  // ── Confirmed screen ────────────────────────────────────────────
  if (confirmed) {
    return (
      <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ maxWidth: 500, width: '100%', textAlign: 'center' }}>
          <div style={{
            width: 88, height: 88, borderRadius: '50%',
            background: 'rgba(74,222,128,0.12)', border: '2px solid #4ade80',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px', fontSize: 40,
          }}>✓</div>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 48, letterSpacing: 2, color: '#4ade80', marginBottom: 6 }}>
            Booking Confirmed!
          </h1>
          <p style={{ color: 'var(--text2)', marginBottom: 32, fontSize: 15 }}>
            Your seats are reserved. Grab your popcorn! 🍿
          </p>

          <div className="card" style={{ padding: 24, textAlign: 'left', marginBottom: 24 }}>
            <div style={{ display: 'flex', gap: 16, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
              <img src={show.movie?.poster} alt=""
                style={{ width: 64, height: 96, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
                onError={e => { e.target.style.display = 'none'; }} />
              <div>
                <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, letterSpacing: 1, marginBottom: 4 }}>
                  {show.movie?.title}
                </h3>
                <p style={{ color: 'var(--text2)', fontSize: 13 }}>
                  {show.theater?.name}
                </p>
                <p style={{ color: 'var(--text2)', fontSize: 13 }}>
                  {show.date} · {show.time} · Screen {show.screen}
                </p>
                <span style={{ fontSize: 12, color: FORMAT_COLOR[show.format] || 'var(--text3)', fontWeight: 600 }}>
                  {show.format}
                </span>
              </div>
            </div>

            {[
              ['Booking ID', confirmed.bookingId, 'var(--accent)'],
              ['Seats', confirmed.seats?.join(', '), 'var(--text)'],
              ['Amount Paid', `₹${confirmed.totalAmount}`, 'var(--accent)'],
              ['Status', 'CONFIRMED', '#4ade80'],
            ].map(([label, value, color]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text3)', fontSize: 13 }}>{label}</span>
                <span style={{ fontWeight: 700, fontSize: 14, color, fontFamily: label === 'Booking ID' ? 'monospace' : 'inherit' }}>
                  {value}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-ghost" onClick={() => navigate('/my-bookings')} style={{ flex: 1, padding: '13px' }}>
              My Bookings
            </button>
            <button className="btn btn-primary" onClick={() => navigate('/')} style={{ flex: 1, padding: '13px' }}>
              Browse More
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Seat selection screen ───────────────────────────────────────
  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', padding: '24px 24px 64px' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="container">
        <button onClick={() => navigate(-1)} style={{
          background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer',
          fontSize: 14, fontFamily: 'DM Sans', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16,
        }}>← Back</button>

        {/* Show info bar */}
        <div className="card" style={{ padding: '14px 20px', marginBottom: 24, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <img src={show.movie?.poster} alt=""
            style={{ width: 44, height: 66, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }}
            onError={e => { e.target.style.display = 'none'; }} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 22, letterSpacing: 1, marginBottom: 4 }}>
              {show.movie?.title}
            </h2>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 13, color: 'var(--text2)' }}>
              <span>🏛️ {show.theater?.name}</span>
              <span>📅 {show.date}</span>
              <span>🕐 {show.time}</span>
              <span>Screen #{show.screen}</span>
              <span style={{ color: FORMAT_COLOR[show.format] || 'var(--accent)', fontWeight: 600 }}>{show.format}</span>
            </div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontSize: 13, color: availableSeats < 20 ? '#f59e0b' : '#4ade80' }}>
              {availableSeats} seats available
            </div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>{bookedSeats.length} booked</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 28, alignItems: 'start' }}>
          {/* ── Seat Map ── */}
          <div>
            {/* Screen */}
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{ height: 4, background: 'linear-gradient(90deg, transparent 0%, var(--accent) 30%, var(--accent) 70%, transparent 100%)', borderRadius: 2, maxWidth: 400, margin: '0 auto 8px' }} />
              <span style={{ fontSize: 11, color: 'var(--text3)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>SCREEN</span>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginBottom: 24, flexWrap: 'wrap' }}>
              {cats.length > 0 ? cats.map(cat => (
                <div key={cat.name} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 16, height: 14, borderRadius: '3px 3px 1px 1px', background: `${cat.color}25`, border: `1px solid ${cat.color}80` }} />
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>{cat.name} ₹{cat.price}</span>
                </div>
              )) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 16, height: 14, borderRadius: '3px 3px 1px 1px', background: 'rgba(232,184,109,0.2)', border: '1px solid rgba(232,184,109,0.5)' }} />
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>Seat ₹{show.basePrice}</span>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 16, height: 14, borderRadius: '3px 3px 1px 1px', background: 'rgba(232,184,109,0.3)', border: '1px solid rgba(232,184,109,0.8)' }} />
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>Selected</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 16, height: 14, borderRadius: '3px 3px 1px 1px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }} />
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>Taken</span>
              </div>
            </div>

            {/* Seat Grid */}
            <div style={{ overflowX: 'auto', paddingBottom: 8 }}>
              <div style={{ display: 'inline-block', minWidth: numCols * 32 + 60 }}>
                {rows.map(row => {
                  const cat = cats.find(c => Array.isArray(c.rows) && c.rows.includes(row));
                  const catColor = cat?.color || '#a3a3a3';
                  return (
                    <div key={row} style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 5 }}>
                      {/* Row label */}
                      <span style={{ width: 22, fontSize: 11, color: catColor, textAlign: 'center', flexShrink: 0, fontWeight: 700, opacity: 0.85 }}>{row}</span>

                      {/* Seats */}
                      {Array.from({ length: numCols }, (_, i) => {
                        const seatId = `${row}${i + 1}`;
                        const isBooked = bookedSeats.includes(seatId);
                        const isSelected = selectedSeats.includes(seatId);
                        return (
                          <button
                            key={seatId}
                            onClick={() => toggleSeat(seatId)}
                            disabled={isBooked}
                            title={`${seatId} ${isBooked ? '(Booked)' : isSelected ? '(Selected)' : `₹${getSeatCategory(seatId).price}`}`}
                            style={{
                              width: 28, height: 24,
                              borderRadius: '4px 4px 2px 2px',
                              cursor: isBooked ? 'not-allowed' : 'pointer',
                              flexShrink: 0, transition: 'all 0.1s',
                              border: isSelected
                                ? '1px solid var(--accent)'
                                : isBooked
                                  ? '1px solid rgba(255,255,255,0.05)'
                                  : `1px solid ${catColor}50`,
                              background: isSelected
                                ? 'rgba(232,184,109,0.4)'
                                : isBooked
                                  ? 'rgba(255,255,255,0.03)'
                                  : `${catColor}18`,
                              transform: isSelected ? 'translateY(-1px)' : 'none',
                            }}
                          />
                        );
                      })}

                      {/* Row label right */}
                      <span style={{ width: 22, fontSize: 11, color: catColor, textAlign: 'center', flexShrink: 0, fontWeight: 700, opacity: 0.85 }}>{row}</span>
                    </div>
                  );
                })}

                {/* Column numbers */}
                <div style={{ display: 'flex', gap: 5, marginTop: 6, paddingLeft: 27 }}>
                  {Array.from({ length: numCols }, (_, i) => (
                    <span key={i} style={{ width: 28, textAlign: 'center', fontSize: 9, color: 'var(--text3)', flexShrink: 0 }}>
                      {i + 1}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Booking Summary ── */}
          <div style={{ position: 'sticky', top: 24 }}>
            <div className="card" style={{ padding: 22 }}>
              <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, letterSpacing: 1, marginBottom: 16, color: 'var(--accent)' }}>
                Summary
              </h3>

              {/* Selected seats display */}
              <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: 12, marginBottom: 16, minHeight: 60 }}>
                {selectedSeats.length === 0 ? (
                  <p style={{ color: 'var(--text3)', fontSize: 13, textAlign: 'center', paddingTop: 6 }}>
                    Click seats to select them
                  </p>
                ) : (
                  <>
                    <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''} selected
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {[...selectedSeats].sort().map(s => {
                        const cat = getSeatCategory(s);
                        return (
                          <span key={s} style={{
                            background: `${cat.color}20`, border: `1px solid ${cat.color}50`,
                            borderRadius: 4, padding: '2px 8px', fontSize: 12, color: cat.color, fontWeight: 600,
                          }}>{s}</span>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* Price breakdown */}
              {selectedSeats.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  {cats.length > 0 ? (
                    cats.map(cat => {
                      const catSeats = selectedSeats.filter(s => Array.isArray(cat.rows) && cat.rows.includes(s[0]));
                      if (!catSeats.length) return null;
                      return (
                        <div key={cat.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text2)', marginBottom: 6 }}>
                          <span>{catSeats.length}× {cat.name}</span>
                          <span>₹{catSeats.length * cat.price}</span>
                        </div>
                      );
                    })
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text2)', marginBottom: 6 }}>
                      <span>{selectedSeats.length}× Seat</span>
                      <span>₹{selectedSeats.length * (show.basePrice || 250)}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text2)', marginBottom: 8 }}>
                    <span>Convenience fee</span>
                    <span>₹{selectedSeats.length > 0 ? 30 : 0}</span>
                  </div>
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 17 }}>
                    <span>Total</span>
                    <span style={{ color: 'var(--accent)' }}>₹{totalAmount + 30}</span>
                  </div>
                </div>
              )}

              <button
                className="btn btn-primary"
                onClick={handleConfirm}
                disabled={selectedSeats.length === 0 || booking}
                style={{ width: '100%', padding: '14px', fontSize: 15, fontWeight: 600 }}
              >
                {booking
                  ? 'Confirming...'
                  : selectedSeats.length === 0
                    ? 'Select Seats'
                    : `Confirm ${selectedSeats.length} Seat${selectedSeats.length > 1 ? 's' : ''}`}
              </button>

              <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text3)', textAlign: 'center' }}>
                {availableSeats} of {totalSeats} seats available
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import PosterImage, { getProxiedUrl } from '../components/PosterImage';

const FORMAT_COLOR = {
  '2D': '#a3a3a3', '3D': '#60a5fa', 'IMAX': '#e8b86d', '4DX': '#f472b6', 'Dolby': '#a78bfa'
};

export default function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [allGrouped, setAllGrouped] = useState([]); // all shows grouped by theater
  const [dates, setDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [showsLoading, setShowsLoading] = useState(false);
  const [error, setError] = useState('');

  // Load movie info
  useEffect(() => {
    axios.get(`/api/movies/${id}`)
      .then(({ data }) => setMovie(data))
      .catch(() => setError('Movie not found'));
  }, [id]);

  // Load all shows for this movie (no date filter = all upcoming)
  useEffect(() => {
    setShowsLoading(true);
    axios.get(`/api/shows/movie/${id}`)
      .then(({ data }) => {
        setAllGrouped(data);

        // Extract unique sorted dates from all shows
        const allDates = [...new Set(
          data.flatMap(g => g.shows.map(s => s.date))
        )].sort();

        setDates(allDates);
        if (allDates.length > 0) setSelectedDate(allDates[0]);
        setLoading(false);
        setShowsLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setShowsLoading(false);
      });
  }, [id]);

  const handleBook = (showId) => {
    if (!user) return navigate('/login', { state: { from: `/movie/${id}` } });
    navigate(`/book/${showId}`);
  };

  // Filter grouped shows by selected date
  const filteredGrouped = allGrouped
    .map(g => ({
      ...g,
      shows: g.shows.filter(s => s.date === selectedDate),
    }))
    .filter(g => g.shows.length > 0);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (error || !movie) return (
    <div className="loading-center">
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🎬</div>
        <p style={{ color: 'var(--text2)' }}>{error || 'Movie not found'}</p>
        <button className="btn btn-ghost" onClick={() => navigate('/')} style={{ marginTop: 16 }}>← Back to Home</button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)' }}>
      {/* Hero Banner */}
      <div style={{ position: 'relative', height: 380, overflow: 'hidden' }}>
        <PosterImage src={movie.poster} alt={movie.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(10px) brightness(0.22)', transform: 'scale(1.12)' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(10,10,15,0.2) 0%, var(--bg) 100%)' }} />
        <div className="container" style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', padding: '0 24px 28px' }}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-end' }}>
            <PosterImage src={movie.poster} alt={movie.title}
              fallbackText={movie.title}
              style={{ width: 130, height: 195, objectFit: 'cover', borderRadius: 10, border: '2px solid rgba(232,184,109,0.35)', boxShadow: '0 20px 56px rgba(0,0,0,0.65)', flexShrink: 0 }}
            />
            <div style={{ paddingBottom: 4 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {movie.genre?.map(g => <span key={g} className="badge badge-gold">{g}</span>)}
                <span className="badge badge-grey">{movie.language}</span>
              </div>
              <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 'clamp(30px,5vw,54px)', letterSpacing: 2, lineHeight: 1.05, marginBottom: 10 }}>
                {movie.title}
              </h1>
              <div style={{ display: 'flex', gap: 18, color: 'var(--text2)', fontSize: 14, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>★ {movie.rating}/10</span>
                <span>🕐 {movie.duration} min</span>
                <span>📅 {movie.releaseDate}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '32px 24px 64px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 36, alignItems: 'start' }}>
          {/* ── Left ── */}
          <div>
            {movie.description && (
              <section style={{ marginBottom: 28 }}>
                <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 22, letterSpacing: 1, marginBottom: 10, color: 'var(--accent)' }}>About</h2>
                <p style={{ color: 'var(--text2)', lineHeight: 1.8, fontSize: 15 }}>{movie.description}</p>
              </section>
            )}

            {movie.cast?.length > 0 && (
              <section style={{ marginBottom: 28 }}>
                <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 22, letterSpacing: 1, marginBottom: 10, color: 'var(--accent)' }}>Cast</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {movie.cast.map(c => (
                    <span key={c} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 14px', fontSize: 13, color: 'var(--text2)' }}>{c}</span>
                  ))}
                </div>
              </section>
            )}

            {/* ── Book Tickets ── */}
            <section>
              <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 22, letterSpacing: 1, marginBottom: 16, color: 'var(--accent)' }}>
                Book Tickets
              </h2>

              {showsLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '20px 0', color: 'var(--text2)' }}>
                  <div className="spinner" style={{ width: 24, height: 24, borderWidth: 2 }} />
                  <span>Loading shows...</span>
                </div>
              ) : dates.length === 0 ? (
                <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: '40px 24px', textAlign: 'center' }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>🗓️</div>
                  <p style={{ color: 'var(--text2)', marginBottom: 6 }}>No shows currently scheduled</p>
                  <p style={{ color: 'var(--text3)', fontSize: 13 }}>Check back soon or contact the cinema</p>
                </div>
              ) : (
                <>
                  {/* Date tabs */}
                  <div style={{ display: 'flex', gap: 8, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
                    {dates.map(date => {
                      const d = new Date(date + 'T00:00:00');
                      const isToday = date === new Date().toISOString().split('T')[0];
                      const isSel = date === selectedDate;
                      return (
                        <button key={date} onClick={() => setSelectedDate(date)} style={{
                          flexShrink: 0, padding: '9px 16px', borderRadius: 8, cursor: 'pointer', textAlign: 'center',
                          border: '1px solid ' + (isSel ? 'var(--accent)' : 'var(--border)'),
                          background: isSel ? 'rgba(232,184,109,0.12)' : 'var(--bg3)',
                          color: isSel ? 'var(--accent)' : 'var(--text2)',
                          fontFamily: 'DM Sans', lineHeight: 1.4,
                        }}>
                          <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 1, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {isToday ? 'Today' : d.toLocaleDateString('en', { weekday: 'short' })}
                          </div>
                          <div style={{ fontSize: 15, fontWeight: 700 }}>{d.getDate()}</div>
                          <div style={{ fontSize: 11 }}>{d.toLocaleDateString('en', { month: 'short' })}</div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Theater rows */}
                  {filteredGrouped.length === 0 ? (
                    <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: '32px', textAlign: 'center', color: 'var(--text3)' }}>
                      No shows on this date — try another date
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {filteredGrouped.map(({ theater, shows }) => (
                        <div key={theater._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                          {/* Theater header */}
                          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                            <div>
                              <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 17, letterSpacing: 1, marginBottom: 2 }}>{theater.name}</h3>
                              <span style={{ fontSize: 12, color: 'var(--text3)' }}>📍 {theater.location}, {theater.city}</span>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                              {theater.amenities?.slice(0, 3).map(a => (
                                <span key={a} className="badge badge-grey" style={{ fontSize: 10 }}>{a}</span>
                              ))}
                            </div>
                          </div>

                          {/* Show time slots */}
                          <div style={{ padding: '14px 18px 10px', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                            {shows.map(show => {
                              const booked = show.bookedSeats?.length || 0;
                              const avail = (show.totalSeats || 120) - booked;
                              const soldOut = avail <= 0;
                              const almostFull = avail <= 20 && avail > 0;
                              return (
                                <button key={show._id}
                                  onClick={() => !soldOut && handleBook(show._id)}
                                  disabled={soldOut}
                                  style={{
                                    padding: '10px 18px', borderRadius: 10, cursor: soldOut ? 'not-allowed' : 'pointer',
                                    border: '1px solid ' + (soldOut ? 'var(--border)' : `${FORMAT_COLOR[show.format]}60`),
                                    background: soldOut ? 'rgba(255,255,255,0.02)' : `${FORMAT_COLOR[show.format]}15`,
                                    textAlign: 'center', fontFamily: 'DM Sans',
                                    opacity: soldOut ? 0.5 : 1,
                                    transition: 'all 0.15s',
                                    minWidth: 90,
                                  }}
                                  onMouseEnter={e => { if (!soldOut) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}
                                >
                                  <div style={{ fontWeight: 700, fontSize: 15, color: soldOut ? 'var(--text3)' : 'var(--text)', marginBottom: 2 }}>
                                    {show.time}
                                  </div>
                                  <div style={{ fontSize: 11, color: FORMAT_COLOR[show.format] || 'var(--text3)', fontWeight: 600, marginBottom: 3 }}>
                                    {show.format} {show.language !== 'English' && `• ${show.language}`}
                                  </div>
                                  <div style={{ fontSize: 11, color: soldOut ? 'var(--red)' : almostFull ? '#f59e0b' : '#4ade80' }}>
                                    {soldOut ? 'Sold Out' : almostFull ? `${avail} left!` : 'Available'}
                                  </div>
                                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
                                    from ₹{show.basePrice}
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                          {/* Seat category pricing legend */}
                          {theater.seatCategories?.length > 0 && (
                            <div style={{ padding: '8px 18px 12px', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                              {theater.seatCategories.map(cat => (
                                <span key={cat.name} style={{ fontSize: 12, color: 'var(--text3)' }}>
                                  <span style={{ color: cat.color || 'var(--accent)', fontWeight: 600 }}>{cat.name}</span>
                                  {' '}₹{cat.price}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>
          </div>

          {/* ── Right sidebar ── */}
          <div style={{ position: 'sticky', top: 84 }}>
            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 20, letterSpacing: 1, marginBottom: 16, color: 'var(--accent)' }}>
                Movie Info
              </h3>
              {[
                ['Duration', `${movie.duration} min`],
                ['Language', movie.language],
                ['Rating', `★ ${movie.rating} / 10`],
                ['Release', movie.releaseDate],
                ['Theaters', dates.length > 0
                  ? `${allGrouped.length} showing`
                  : 'None scheduled'],
              ].map(([label, value]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                  <span style={{ color: 'var(--text3)' }}>{label}</span>
                  <span style={{ color: 'var(--text)', fontWeight: 500 }}>{value}</span>
                </div>
              ))}
              {!user && (
                <button className="btn btn-primary" onClick={() => navigate('/login', { state: { from: `/movie/${id}` } })}
                  style={{ width: '100%', marginTop: 16, padding: '11px' }}>
                  Login to Book
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MovieCard from '../components/MovieCard';

const GENRES = ['All', 'Action', 'Drama', 'Sci-Fi', 'Thriller', 'Romance', 'Mystery', 'Adventure', 'Cyberpunk', 'Superhero'];
const LANGUAGES = ['All', 'English', 'Hindi', 'Tamil', 'Telugu'];

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('All');
  const [language, setLanguage] = useState('All');

  useEffect(() => {
    fetchMovies();
  }, [genre, language]);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const params = {};
      if (genre !== 'All') params.genre = genre;
      if (language !== 'All') params.language = language;
      const { data } = await axios.get('/api/movies', { params });
      setMovies(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const filtered = movies.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1020 50%, #0a0a0f 100%)',
        borderBottom: '1px solid var(--border)',
        padding: '60px 24px 48px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(232,184,109,0.08) 0%, transparent 60%)',
          pointerEvents: 'none',
        }} />
        <h1 style={{
          fontFamily: 'Bebas Neue', fontSize: 'clamp(52px, 8vw, 96px)',
          letterSpacing: 4, color: 'var(--text)', lineHeight: 1,
          marginBottom: 8,
        }}>
          Book Your <span style={{ color: 'var(--accent)' }}>Cinema</span>
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 16, marginBottom: 32, maxWidth: 400, margin: '0 auto 32px' }}>
          Discover movies, pick your seats, and never miss the show.
        </p>

        {/* Search */}
        <div style={{
          maxWidth: 480, margin: '0 auto',
          position: 'relative',
        }}>
          <input
            type="text"
            placeholder="Search movies..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10,
              color: 'var(--text)', fontFamily: 'DM Sans', fontSize: 16,
              padding: '14px 20px 14px 48px', outline: 'none',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'}
          />
          <span style={{
            position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text3)', fontSize: 18,
          }}>🔍</span>
        </div>
      </div>

      <div className="container" style={{ padding: '32px 24px' }}>
        {/* Filters */}
        <div style={{
          display: 'flex', gap: 12, marginBottom: 32,
          overflowX: 'auto', paddingBottom: 4,
        }}>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            {GENRES.map(g => (
              <button
                key={g}
                onClick={() => setGenre(g)}
                className="btn"
                style={{
                  padding: '6px 14px', fontSize: 13, flexShrink: 0,
                  background: genre === g ? 'var(--accent)' : 'var(--bg3)',
                  color: genre === g ? '#0a0a0f' : 'var(--text2)',
                  border: '1px solid ' + (genre === g ? 'var(--accent)' : 'var(--border)'),
                }}
              >
                {g}
              </button>
            ))}
          </div>
          <div style={{ width: 1, background: 'var(--border)', flexShrink: 0 }} />
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            {LANGUAGES.map(l => (
              <button
                key={l}
                onClick={() => setLanguage(l)}
                className="btn"
                style={{
                  padding: '6px 14px', fontSize: 13, flexShrink: 0,
                  background: language === l ? 'rgba(232,184,109,0.15)' : 'var(--bg3)',
                  color: language === l ? 'var(--accent)' : 'var(--text2)',
                  border: '1px solid ' + (language === l ? 'rgba(232,184,109,0.3)' : 'var(--border)'),
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <div style={{ marginBottom: 24, color: 'var(--text2)', fontSize: 14 }}>
          {loading ? 'Loading...' : `${filtered.length} movie${filtered.length !== 1 ? 's' : ''} available`}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text3)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎬</div>
            <p style={{ fontSize: 18 }}>No movies found</p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: 20,
          }}>
            {filtered.map(m => <MovieCard key={m._id} movie={m} />)}
          </div>
        )}
      </div>
    </div>
  );
}

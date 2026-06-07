import React from 'react';
import { useNavigate } from 'react-router-dom';
import PosterImage from './PosterImage';

export default function MovieCard({ movie }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/movie/${movie._id}`)}
      style={{
        background: 'var(--card)', border: '1px solid var(--border)',
        borderRadius: 12, overflow: 'hidden', cursor: 'pointer',
        transition: 'all 0.25s ease', position: 'relative',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.borderColor = 'rgba(232,184,109,0.3)';
        e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.5)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ position: 'relative', paddingTop: '150%', overflow: 'hidden' }}>
        <PosterImage
          src={movie.poster}
          alt={movie.title}
          fallbackText={movie.title}
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%',
            objectFit: 'cover', transition: 'transform 0.4s ease',
          }}
        />
        {/* Rating badge */}
        <div style={{
          position: 'absolute', top: 10, right: 10, zIndex: 2,
          background: 'rgba(10,10,15,0.85)', backdropFilter: 'blur(8px)',
          borderRadius: 6, padding: '4px 8px',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <span style={{ color: 'var(--accent)', fontSize: 12 }}>★</span>
          <span style={{ color: 'var(--text)', fontSize: 12, fontWeight: 600 }}>{movie.rating}</span>
        </div>
        {/* Genre overlay */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 2,
          background: 'linear-gradient(transparent, rgba(10,10,15,0.95))',
          padding: '40px 14px 14px',
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {movie.genre?.slice(0, 2).map(g => (
              <span key={g} className="badge badge-gold" style={{ fontSize: 11 }}>{g}</span>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '14px 16px 16px' }}>
        <h3 style={{
          fontFamily: 'Bebas Neue', fontSize: 19, letterSpacing: 1,
          color: 'var(--text)', marginBottom: 4, lineHeight: 1.2,
        }}>
          {movie.title}
        </h3>
        <div style={{ display: 'flex', gap: 12, color: 'var(--text2)', fontSize: 13 }}>
          <span>{movie.language}</span>
          <span>·</span>
          <span>{movie.duration} min</span>
        </div>
        <button className="btn btn-primary" style={{ width: '100%', marginTop: 12, padding: '10px', fontSize: 14 }}>
          Book Now
        </button>
      </div>
    </div>
  );
}

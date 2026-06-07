import React, { useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`toast ${type}`} onClick={onClose}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{ fontSize: 18, flexShrink: 0 }}>
          {type === 'success' ? '✓' : '✕'}
        </span>
        <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.4 }}>{message}</p>
      </div>
    </div>
  );
}

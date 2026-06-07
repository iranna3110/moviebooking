import React, { useState } from 'react';

/**
 * Smart poster image component.
 * - Tries the direct URL first (works for most CDNs like Unsplash, TMDB, etc.)
 * - If that fails (hotlink-blocked), automatically retries via our backend proxy
 * - If proxy also fails, shows a styled placeholder
 */

const PROXY_BASE = '/api/proxy/image?url=';

// Known hotlink-blocking domains that need the proxy immediately
const NEEDS_PROXY = [
  'tallengestore.com',
  'wallpaper',
  'shopify',
  'cdn.shopify',
  'staticflickr.com',
  'pinimg.com',
  'media.istockphoto',
  'gettyimages',
  'shutterstock',
  'alamy.com',
];

const needsProxyNow = (url) => {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    return NEEDS_PROXY.some(d => hostname.includes(d));
  } catch {
    return false;
  }
};

export default function PosterImage({
  src,
  alt = '',
  style = {},
  fallbackText = alt,
  className,
}) {
  const proxyUrl = src ? PROXY_BASE + encodeURIComponent(src) : null;
  const initialSrc = src && needsProxyNow(src) ? proxyUrl : src;

  const [imgSrc, setImgSrc] = useState(initialSrc);
  const [triedProxy, setTriedProxy] = useState(needsProxyNow(src));
  const [failed, setFailed] = useState(!src);

  const handleError = () => {
    if (!triedProxy && proxyUrl) {
      // First failure — try proxy
      setImgSrc(proxyUrl);
      setTriedProxy(true);
    } else {
      // Proxy also failed — show placeholder
      setFailed(true);
    }
  };

  if (failed || !src) {
    return (
      <div
        className={className}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #1a1a26 0%, #12121a 100%)',
          color: 'var(--accent)',
          fontFamily: 'Bebas Neue',
          fontSize: Math.min((style.width || 120) / 5, 28),
          letterSpacing: 1,
          textAlign: 'center',
          padding: 8,
          ...style,
        }}
      >
        {fallbackText
          ? fallbackText.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase()
          : '🎬'}
      </div>
    );
  }

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      style={style}
      onError={handleError}
      loading="lazy"
    />
  );
}

// Utility: convert any poster URL to proxied version (for use in CSS backgrounds etc.)
export const getProxiedUrl = (url) => {
  if (!url) return null;
  return PROXY_BASE + encodeURIComponent(url);
};

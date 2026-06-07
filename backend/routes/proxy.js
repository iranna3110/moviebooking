const express = require('express');
const https = require('https');
const http = require('http');
const router = express.Router();

// Image proxy — fetches an external image server-side and pipes it to the client.
// This bypasses hotlink protection / CORS restrictions on image hosts.
// Usage: GET /api/proxy/image?url=<encoded-url>
router.get('/image', async (req, res) => {
  const { url } = req.query;

  if (!url) return res.status(400).json({ message: 'Missing url parameter' });

  let decoded;
  try {
    decoded = decodeURIComponent(url);
    new URL(decoded); // validate it's a real URL
  } catch {
    return res.status(400).json({ message: 'Invalid URL' });
  }

  // Block private/local network requests
  const hostname = new URL(decoded).hostname;
  if (['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname) ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('10.') ||
      hostname.startsWith('172.')) {
    return res.status(403).json({ message: 'Private URLs not allowed' });
  }

  const protocol = decoded.startsWith('https') ? https : http;

  const options = {
    headers: {
      // Spoof browser-like headers so hotlink-blocking sites serve the image
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Referer': new URL(decoded).origin + '/',
      'Sec-Fetch-Dest': 'image',
      'Sec-Fetch-Mode': 'no-cors',
      'Cache-Control': 'no-cache',
    },
    timeout: 10000,
  };

  const makeRequest = (targetUrl, redirectCount = 0) => {
    if (redirectCount > 5) {
      return res.status(502).json({ message: 'Too many redirects' });
    }

    const proto = targetUrl.startsWith('https') ? https : http;

    const req2 = proto.get(targetUrl, options, (imgRes) => {
      // Follow redirects
      if ([301, 302, 303, 307, 308].includes(imgRes.statusCode) && imgRes.headers.location) {
        const redirectUrl = imgRes.headers.location.startsWith('http')
          ? imgRes.headers.location
          : new URL(imgRes.headers.location, targetUrl).href;
        imgRes.resume();
        return makeRequest(redirectUrl, redirectCount + 1);
      }

      if (imgRes.statusCode !== 200) {
        return res.status(imgRes.statusCode || 502).json({ message: `Upstream returned ${imgRes.statusCode}` });
      }

      const contentType = imgRes.headers['content-type'] || 'image/jpeg';
      if (!contentType.startsWith('image/')) {
        imgRes.resume();
        return res.status(415).json({ message: 'URL does not point to an image' });
      }

      // Cache the proxied image for 1 hour
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('Access-Control-Allow-Origin', '*');
      imgRes.pipe(res);
    });

    req2.on('error', (err) => {
      if (!res.headersSent) {
        res.status(502).json({ message: 'Failed to fetch image: ' + err.message });
      }
    });

    req2.setTimeout(10000, () => {
      req2.destroy();
      if (!res.headersSent) {
        res.status(504).json({ message: 'Image fetch timed out' });
      }
    });
  };

  makeRequest(decoded);
});

module.exports = router;

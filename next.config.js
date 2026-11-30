/** @type {import('next').NextConfig} */

// The Express API. The browser never calls it directly: every /api request goes to this
// website and Next.js forwards it (see rewrites below). The login cookie then belongs to
// the website's own domain, so it works even when the API is hosted somewhere else.
const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:5000').trim().replace(/\/+$/, '');

// Sent with every page: stops other sites from showing this one inside a frame (clickjacking),
// stops browsers from guessing file types, and keeps full addresses private when a visitor
// follows a link to another site.
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      // Portfolio screenshots are stored in Cloudinary
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // The admin panel never appears in search results, even if someone links to it.
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/admin', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` }];
  },
};

module.exports = nextConfig;

/** @type {import('next').NextConfig} */

// The Express API. The browser never calls it directly: every /api request goes to this
// website and Next.js forwards it (see rewrites below). The login cookie then belongs to
// the website's own domain, so it works even when the API is hosted somewhere else.
const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:5000').trim().replace(/\/+$/, '');

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Portfolio screenshots are stored in Cloudinary
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` }];
  },
};

module.exports = nextConfig;

// Where the Express API lives. Only used on the server (page rendering and the /api proxy),
// never in the browser: the browser always calls this site's own /api address.
// Set BACKEND_URL in client/.env.local (or in Vercel), for example https://devledger-api.onrender.com
export const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:5000').trim().replace(/\/+$/, '');

export const SERVER_API_URL = `${BACKEND_URL}/api`;

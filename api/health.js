import { reply } from '../server/http.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader?.('Allow', 'GET');
    return reply(res, 405, { error: 'Method not allowed. Use GET.' });
  }
  return reply(res, 200, {
    status: 'healthy',
    service: 'SafeAid API',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    ...(process.env.VERCEL_GIT_COMMIT_SHA && { revision: process.env.VERCEL_GIT_COMMIT_SHA })
  });
}

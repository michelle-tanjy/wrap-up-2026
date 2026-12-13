import { getRedisConfig, readEventState, sendJson } from './_redis.mjs';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: `Method ${req.method} Not Allowed` });
  }

  if (!getRedisConfig()) {
    return sendJson(res, 503, {
      error: 'Upstash Redis is not configured. Connect Upstash Redis in Vercel Storage and redeploy.',
    });
  }

  try {
    const state = await readEventState();
    return sendJson(res, 200, state);
  } catch (err) {
    console.error('GET /api/event failed:', err);
    return sendJson(res, 500, { error: 'Failed to load event state from Redis.' });
  }
}

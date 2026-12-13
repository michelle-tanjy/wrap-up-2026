import { appendIceBreaker, getRedisConfig, parseJsonBody, sendJson } from '../_redis.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: `Method ${req.method} Not Allowed` });
  }

  if (!getRedisConfig()) {
    return sendJson(res, 503, {
      error: 'Upstash Redis is not configured. Connect Upstash Redis in Vercel Storage and redeploy.',
    });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: 'Invalid JSON payload.' });
  }

  const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 60) : '';
  const emoji = typeof body?.emoji === 'string' ? body.emoji.trim().slice(0, 16) : '';
  const moment = typeof body?.moment === 'string' ? body.moment.trim().slice(0, 400) : '';

  if (!name || !emoji || !moment) {
    return sendJson(res, 400, { error: 'Name, Emoji, and 2026 moment are required.' });
  }

  try {
    const item = await appendIceBreaker({ name, emoji, moment });
    return sendJson(res, 201, item);
  } catch (err) {
    console.error('POST /api/event/icebreaker failed:', err);
    return sendJson(res, 500, { error: 'Failed to save reflection to Redis.' });
  }
}

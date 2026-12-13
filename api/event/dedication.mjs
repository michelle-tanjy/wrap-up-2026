import { getRedisConfig, parseJsonBody, prependDedication, sendJson } from '../_redis.mjs';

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

  const memberId = typeof body?.memberId === 'string' ? body.memberId.trim().slice(0, 40) : '';
  const authorName =
    typeof body?.authorName === 'string' && body.authorName.trim()
      ? body.authorName.trim().slice(0, 60)
      : 'A teammate';
  const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 400) : '';

  if (!memberId || !message) {
    return sendJson(res, 400, { error: 'Teammate and dedication message are required.' });
  }

  try {
    const note = await prependDedication({ memberId, authorName, message });
    return sendJson(res, 201, note);
  } catch (err) {
    console.error('POST /api/event/dedication failed:', err);
    return sendJson(res, 500, { error: 'Failed to save dedication note to Redis.' });
  }
}

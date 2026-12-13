import { appendIceBreaker, getRedisConfig, jsonResponse } from '../_redis';

export async function POST(request: Request): Promise<Response> {
  if (!getRedisConfig()) {
    return jsonResponse(
      { error: 'Upstash Redis is not configured. Connect Upstash Redis in Vercel Storage and redeploy.' },
      503
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
  }

  const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 60) : '';
  const emoji = typeof body?.emoji === 'string' ? body.emoji.trim().slice(0, 16) : '';
  const moment = typeof body?.moment === 'string' ? body.moment.trim().slice(0, 400) : '';

  if (!name || !emoji || !moment) {
    return jsonResponse({ error: 'Name, Emoji, and 2026 moment are required.' }, 400);
  }

  try {
    const item = await appendIceBreaker({ name, emoji, moment });
    return jsonResponse(item, 201);
  } catch (err) {
    console.error('POST /api/event/icebreaker failed:', err);
    return jsonResponse({ error: 'Failed to save reflection to Redis.' }, 500);
  }
}

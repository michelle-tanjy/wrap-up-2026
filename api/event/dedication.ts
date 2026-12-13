import { getRedisConfig, jsonResponse, prependDedication } from '../_redis';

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

  const memberId = typeof body?.memberId === 'string' ? body.memberId.trim().slice(0, 40) : '';
  const authorName =
    typeof body?.authorName === 'string' && body.authorName.trim()
      ? body.authorName.trim().slice(0, 60)
      : 'A teammate';
  const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 400) : '';

  if (!memberId || !message) {
    return jsonResponse({ error: 'Teammate and dedication message are required.' }, 400);
  }

  try {
    const note = await prependDedication({ memberId, authorName, message });
    return jsonResponse(note, 201);
  } catch (err) {
    console.error('POST /api/event/dedication failed:', err);
    return jsonResponse({ error: 'Failed to save dedication note to Redis.' }, 500);
  }
}

import { appendHopeWord, getRedisConfig, jsonResponse } from '../_redis';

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
  const word = typeof body?.word === 'string' ? body.word.trim().slice(0, 40) : '';

  if (!name || !word) {
    return jsonResponse({ error: 'Name and your 2027 word are required.' }, 400);
  }

  try {
    const item = await appendHopeWord({ name, word });
    return jsonResponse(item, 201);
  } catch (err) {
    console.error('POST /api/event/hope failed:', err);
    return jsonResponse({ error: 'Failed to save 2027 word to Redis.' }, 500);
  }
}

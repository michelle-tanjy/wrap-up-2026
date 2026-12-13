import { getRedisConfig, jsonResponse, readEventState } from './_redis';

export async function GET(): Promise<Response> {
  if (!getRedisConfig()) {
    return jsonResponse(
      { error: 'Upstash Redis is not configured. Connect Upstash Redis in Vercel Storage and redeploy.' },
      503
    );
  }

  try {
    const state = await readEventState();
    return jsonResponse(state, 200);
  } catch (err) {
    console.error('GET /api/event failed:', err);
    return jsonResponse({ error: 'Failed to load event state from Redis.' }, 500);
  }
}

const KEYS = {
  iceBreakers: 'aicoe2026:icebreakers',
  dedications: 'aicoe2026:dedications',
  hopeWords: 'aicoe2026:hopeWords',
};

const PAPER_TONES = ['ivory', 'butter', 'sage', 'blush'];

export function getRedisConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

async function runPipeline(commands) {
  const config = getRedisConfig();
  if (!config) {
    throw new Error('Upstash Redis environment variables are not configured.');
  }

  const res = await fetch(`${config.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Upstash Redis request failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  return data.map((entry) => {
    if (entry && entry.error) {
      throw new Error(`Upstash Redis command error: ${entry.error}`);
    }
    return entry ? entry.result : null;
  });
}

function parseList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const items = [];
  for (const entry of rawList) {
    if (typeof entry !== 'string') continue;
    try {
      items.push(JSON.parse(entry));
    } catch {
      // Skip malformed entry
    }
  }
  return items;
}

export async function readEventState() {
  const [iceRaw, dedRaw, hopeRaw] = await runPipeline([
    ['LRANGE', KEYS.iceBreakers, '0', '-1'],
    ['LRANGE', KEYS.dedications, '0', '-1'],
    ['LRANGE', KEYS.hopeWords, '0', '-1'],
  ]);

  return {
    iceBreakers: parseList(iceRaw),
    dedications: parseList(dedRaw),
    hopeWords: parseList(hopeRaw),
  };
}

export async function appendIceBreaker({ name, emoji, moment }) {
  const item = {
    id: `ice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    emoji,
    moment,
    createdAt: new Date().toISOString(),
  };

  await runPipeline([['RPUSH', KEYS.iceBreakers, JSON.stringify(item)]]);
  return item;
}

export async function prependDedication({ memberId, authorName, message }) {
  const [countRaw] = await runPipeline([['LLEN', KEYS.dedications]]);
  const currentCount = typeof countRaw === 'number' ? countRaw : 0;

  const note = {
    id: `ded-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    memberId,
    authorName,
    message,
    paperTone: PAPER_TONES[currentCount % PAPER_TONES.length],
    tiltDeg: Number(((Math.random() - 0.5) * 4).toFixed(1)),
    createdAt: new Date().toISOString(),
  };

  await runPipeline([['LPUSH', KEYS.dedications, JSON.stringify(note)]]);
  return note;
}

export async function appendHopeWord({ name, word }) {
  const item = {
    id: `hope-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    word,
    createdAt: new Date().toISOString(),
  };

  await runPipeline([['RPUSH', KEYS.hopeWords, JSON.stringify(item)]]);
  return item;
}

export async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }

  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}');
  }

  if (Buffer.isBuffer(req.body)) {
    return JSON.parse(req.body.toString('utf8') || '{}');
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

export function sendJson(res, status, body) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res.status(status).json(body);
}

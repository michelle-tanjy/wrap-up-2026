import type {
  BondingEventState,
  DedicationNote,
  EmojiReflectionItem,
  HopeWordItem,
} from '../src/types/bonding';

const KEYS = {
  iceBreakers: 'aicoe2026:icebreakers',
  dedications: 'aicoe2026:dedications',
  hopeWords: 'aicoe2026:hopeWords',
} as const;

const PAPER_TONES: DedicationNote['paperTone'][] = ['ivory', 'butter', 'sage', 'blush'];

export function getRedisConfig(): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

async function runPipeline(commands: (string | number)[][]): Promise<unknown[]> {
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
    cache: 'no-store',
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Upstash Redis request failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as Array<{ result?: unknown; error?: string }>;
  return data.map((entry) => {
    if (entry.error) {
      throw new Error(`Upstash Redis command error: ${entry.error}`);
    }
    return entry.result;
  });
}

function parseList<T>(rawList: unknown): T[] {
  if (!Array.isArray(rawList)) return [];
  const items: T[] = [];
  for (const entry of rawList) {
    if (typeof entry !== 'string') continue;
    try {
      items.push(JSON.parse(entry) as T);
    } catch {
      // Skip malformed entry
    }
  }
  return items;
}

export async function readEventState(): Promise<BondingEventState> {
  const [iceRaw, dedRaw, hopeRaw] = await runPipeline([
    ['LRANGE', KEYS.iceBreakers, '0', '-1'],
    ['LRANGE', KEYS.dedications, '0', '-1'],
    ['LRANGE', KEYS.hopeWords, '0', '-1'],
  ]);

  return {
    iceBreakers: parseList<EmojiReflectionItem>(iceRaw),
    dedications: parseList<DedicationNote>(dedRaw),
    hopeWords: parseList<HopeWordItem>(hopeRaw),
  };
}

export async function appendIceBreaker(input: {
  name: string;
  emoji: string;
  moment: string;
}): Promise<EmojiReflectionItem> {
  const item: EmojiReflectionItem = {
    id: `ice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: input.name,
    emoji: input.emoji,
    moment: input.moment,
    createdAt: new Date().toISOString(),
  };

  await runPipeline([['RPUSH', KEYS.iceBreakers, JSON.stringify(item)]]);
  return item;
}

export async function prependDedication(input: {
  memberId: string;
  authorName: string;
  message: string;
}): Promise<DedicationNote> {
  const [countRaw] = await runPipeline([['LLEN', KEYS.dedications]]);
  const currentCount = typeof countRaw === 'number' ? countRaw : 0;

  const note: DedicationNote = {
    id: `ded-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    memberId: input.memberId,
    authorName: input.authorName,
    message: input.message,
    paperTone: PAPER_TONES[currentCount % PAPER_TONES.length],
    tiltDeg: Number(((Math.random() - 0.5) * 4).toFixed(1)),
    createdAt: new Date().toISOString(),
  };

  await runPipeline([['LPUSH', KEYS.dedications, JSON.stringify(note)]]);
  return note;
}

export async function appendHopeWord(input: {
  name: string;
  word: string;
}): Promise<HopeWordItem> {
  const item: HopeWordItem = {
    id: `hope-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: input.name,
    word: input.word,
    createdAt: new Date().toISOString(),
  };

  await runPipeline([['RPUSH', KEYS.hopeWords, JSON.stringify(item)]]);
  return item;
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}

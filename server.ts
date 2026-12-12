import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { INITIAL_EVENT_STATE } from './src/data/teamData.ts';
import type { BondingEventState, DedicationNote } from './src/types/bonding.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'bonding-session.json');

const PAPER_TONES: DedicationNote['paperTone'][] = ['ivory', 'butter', 'sage', 'blush'];

function readStore(): BondingEventState {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_EVENT_STATE, null, 2), 'utf8');
      return structuredClone(INITIAL_EVENT_STATE);
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<BondingEventState>;
    return {
      iceBreakers: Array.isArray(parsed.iceBreakers)
        ? parsed.iceBreakers
        : INITIAL_EVENT_STATE.iceBreakers,
      dedications: Array.isArray(parsed.dedications)
        ? parsed.dedications
        : INITIAL_EVENT_STATE.dedications,
      hopeWords: Array.isArray(parsed.hopeWords)
        ? parsed.hopeWords
        : INITIAL_EVENT_STATE.hopeWords,
    };
  } catch {
    return structuredClone(INITIAL_EVENT_STATE);
  }
}

function writeStore(state: BondingEventState): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // Keep serving from memory if filesystem write fails
  }
}

let eventState: BondingEventState = readStore();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/event', (_req, res) => {
    res.json(eventState);
  });

  app.post('/api/event/icebreaker', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 60) : '';
    const emoji = typeof req.body?.emoji === 'string' ? req.body.emoji.trim().slice(0, 16) : '';
    const moment = typeof req.body?.moment === 'string' ? req.body.moment.trim().slice(0, 400) : '';

    if (!name || !emoji || !moment) {
      res.status(400).json({ error: 'Name, Emoji, and 2026 moment are required.' });
      return;
    }

    const item = {
      id: `ice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      emoji,
      moment,
      createdAt: new Date().toISOString(),
    };

    eventState = {
      ...eventState,
      iceBreakers: [...eventState.iceBreakers, item],
    };
    writeStore(eventState);
    res.status(201).json(item);
  });

  app.post('/api/event/dedication', (req, res) => {
    const memberId =
      typeof req.body?.memberId === 'string' ? req.body.memberId.trim().slice(0, 40) : '';
    const authorName =
      typeof req.body?.authorName === 'string' && req.body.authorName.trim()
        ? req.body.authorName.trim().slice(0, 60)
        : 'A teammate';
    const message =
      typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 400) : '';

    if (!memberId || !message) {
      res.status(400).json({ error: 'Teammate and dedication message are required.' });
      return;
    }

    const note: DedicationNote = {
      id: `ded-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      memberId,
      authorName,
      message,
      paperTone: PAPER_TONES[eventState.dedications.length % PAPER_TONES.length],
      tiltDeg: Number(((Math.random() - 0.5) * 4).toFixed(1)),
      createdAt: new Date().toISOString(),
    };

    eventState = {
      ...eventState,
      dedications: [note, ...eventState.dedications],
    };
    writeStore(eventState);
    res.status(201).json(note);
  });

  app.post('/api/event/hope', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 60) : '';
    const rawWord = typeof req.body?.word === 'string' ? req.body.word.trim().slice(0, 40) : '';

    if (!name || !rawWord) {
      res.status(400).json({ error: 'Name and your 2027 word are required.' });
      return;
    }

    const item = {
      id: `hope-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      word: rawWord,
      createdAt: new Date().toISOString(),
    };

    eventState = {
      ...eventState,
      hopeWords: [...eventState.hopeWords, item],
    };
    writeStore(eventState);
    res.status(201).json(item);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

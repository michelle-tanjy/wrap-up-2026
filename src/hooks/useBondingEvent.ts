import { useCallback, useEffect, useState } from 'react';
import { INITIAL_EVENT_STATE } from '../data/teamData';
import {
  BondingEventState,
  DedicationNote,
  EmojiReflectionItem,
  HopeWordItem,
} from '../types/bonding';

const ATTENDEE_NAME_KEY = 'yearend_attendee_name_v1';
const LOCAL_CACHE_KEY = 'yearend_event_cache_v3';

const PAPER_TONES: DedicationNote['paperTone'][] = ['ivory', 'butter', 'sage', 'blush'];

function persistLocalCache(state: BondingEventState) {
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function useBondingEvent() {
  const [state, setState] = useState<BondingEventState>(() => {
    try {
      const cached = localStorage.getItem(LOCAL_CACHE_KEY);
      if (cached) {
        return JSON.parse(cached) as BondingEventState;
      }
    } catch {
      // ignore
    }
    return INITIAL_EVENT_STATE;
  });

  const [attendeeName, setAttendeeNameState] = useState<string>(() => {
    try {
      return localStorage.getItem(ATTENDEE_NAME_KEY) || '';
    } catch {
      return '';
    }
  });

  const updateAndCacheState = useCallback(
    (updater: (prev: BondingEventState) => BondingEventState) => {
      setState((prev) => {
        const next = updater(prev);
        persistLocalCache(next);
        return next;
      });
    },
    []
  );

  const setAttendeeName = useCallback((name: string) => {
    const trimmed = name.trim();
    setAttendeeNameState(trimmed);
    try {
      if (trimmed) {
        localStorage.setItem(ATTENDEE_NAME_KEY, trimmed);
      } else {
        localStorage.removeItem(ATTENDEE_NAME_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchEventState = useCallback(async () => {
    try {
      const res = await fetch('/api/event', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as BondingEventState;
      setState(data);
      persistLocalCache(data);
    } catch {
      // Fallback gracefully to cached/seeded state
    }
  }, []);

  useEffect(() => {
    void fetchEventState();
    const interval = setInterval(() => {
      void fetchEventState();
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchEventState]);

  const submitIceBreaker = useCallback(
    async (payload: { name: string; emoji: string; moment: string }) => {
      const name = payload.name.trim();
      const emoji = payload.emoji.trim();
      const moment = payload.moment.trim();
      if (!name || !emoji || !moment) return null;

      if (name) {
        setAttendeeName(name);
      }

      try {
        const res = await fetch('/api/event/icebreaker', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, emoji, moment }),
        });
        if (res.ok) {
          const created = (await res.json()) as EmojiReflectionItem;
          updateAndCacheState((prev) => ({
            ...prev,
            iceBreakers: [...prev.iceBreakers, created],
          }));
          return created;
        }
      } catch {
        // Fallback local update
      }

      const fallback: EmojiReflectionItem = {
        id: `ice-${Date.now()}`,
        name,
        emoji,
        moment,
        createdAt: new Date().toISOString(),
      };
      updateAndCacheState((prev) => ({
        ...prev,
        iceBreakers: [...prev.iceBreakers, fallback],
      }));
      return fallback;
    },
    [setAttendeeName, updateAndCacheState]
  );

  const submitDedication = useCallback(
    async (payload: { memberId: string; authorName?: string; message: string }) => {
      const memberId = payload.memberId.trim();
      const message = payload.message.trim();
      const authorName = (payload.authorName || attendeeName || 'A teammate').trim();
      if (!memberId || !message) return null;

      try {
        const res = await fetch('/api/event/dedication', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ memberId, authorName, message }),
        });
        if (res.ok) {
          const created = (await res.json()) as DedicationNote;
          updateAndCacheState((prev) => ({
            ...prev,
            dedications: [created, ...prev.dedications],
          }));
          return created;
        }
      } catch {
        // Fallback local update
      }

      const fallback: DedicationNote = {
        id: `ded-${Date.now()}`,
        memberId,
        authorName,
        message,
        paperTone: PAPER_TONES[state.dedications.length % PAPER_TONES.length],
        tiltDeg: Number(((Math.random() - 0.5) * 4).toFixed(1)),
        createdAt: new Date().toISOString(),
      };
      updateAndCacheState((prev) => ({
        ...prev,
        dedications: [fallback, ...prev.dedications],
      }));
      return fallback;
    },
    [attendeeName, state.dedications.length, updateAndCacheState]
  );

  const submitHopeWord = useCallback(
    async (payload: { name: string; word: string }) => {
      const name = payload.name.trim();
      const word = payload.word.trim();
      if (!name || !word) return null;

      if (name) {
        setAttendeeName(name);
      }

      try {
        const res = await fetch('/api/event/hope', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, word }),
        });
        if (res.ok) {
          const created = (await res.json()) as HopeWordItem;
          updateAndCacheState((prev) => ({
            ...prev,
            hopeWords: [...prev.hopeWords, created],
          }));
          return created;
        }
      } catch {
        // Fallback local update
      }

      const fallback: HopeWordItem = {
        id: `hope-${Date.now()}`,
        name,
        word,
        createdAt: new Date().toISOString(),
      };
      updateAndCacheState((prev) => ({
        ...prev,
        hopeWords: [...prev.hopeWords, fallback],
      }));
      return fallback;
    },
    [setAttendeeName, updateAndCacheState]
  );

  return {
    state,
    attendeeName,
    setAttendeeName,
    submitIceBreaker,
    submitDedication,
    submitHopeWord,
    refresh: fetchEventState,
  };
}

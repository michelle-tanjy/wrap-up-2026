import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BreathingSession,
  MoodLog,
  MoodType,
  ReflectionEntry,
  ReflectionPeriod,
  StillnessStoreState,
} from '../types/stillness';

const STORAGE_KEY = 'stillness_app_state_v1';

export function getDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function offsetDateKey(baseDate: Date, offsetDays: number): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offsetDays);
  return getDateKey(d);
}

function buildSeedState(): StillnessStoreState {
  const now = new Date();
  const d0 = getDateKey(now);
  const d1 = offsetDateKey(now, -1);
  const d2 = offsetDateKey(now, -2);
  const d3 = offsetDateKey(now, -3);
  const d4 = offsetDateKey(now, -4);
  const d5 = offsetDateKey(now, -5);
  const d6 = offsetDateKey(now, -6);

  const isoFor = (offsetDays: number, hour: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + offsetDays);
    d.setHours(hour, 15, 0, 0);
    return d.toISOString();
  };

  const moodLogs: Record<string, MoodLog> = {
    [d0]: { dateKey: d0, mood: 'Grounded', updatedAt: isoFor(0, 18) },
    [d1]: { dateKey: d1, mood: 'Calm', updatedAt: isoFor(-1, 20) },
    [d2]: { dateKey: d2, mood: 'Grateful', updatedAt: isoFor(-2, 19) },
    [d3]: { dateKey: d3, mood: 'Grounded', updatedAt: isoFor(-3, 21) },
    [d4]: { dateKey: d4, mood: 'Restless', updatedAt: isoFor(-4, 17) },
    [d5]: { dateKey: d5, mood: 'Calm', updatedAt: isoFor(-5, 20) },
    [d6]: { dateKey: d6, mood: 'Grateful', updatedAt: isoFor(-6, 9) },
  };

  const entries: ReflectionEntry[] = [
    {
      id: 'seed-1',
      dateKey: d1,
      createdAt: isoFor(-1, 20),
      period: 'evening',
      promptTitle: 'What is one quiet moment you noticed today?',
      content:
        'Making tea late in the afternoon while watching the light fade along the kitchen wall — five minutes without checking a screen.',
      mood: 'Calm',
    },
    {
      id: 'seed-2',
      dateKey: d2,
      createdAt: isoFor(-2, 8),
      period: 'morning',
      promptTitle: 'What is one thing within your control that deserves your focus today?',
      content:
        'Bringing steady patience to my afternoon conversation instead of rushing to solve everything at once.',
      mood: 'Grateful',
    },
    {
      id: 'seed-3',
      dateKey: d3,
      createdAt: isoFor(-3, 21),
      period: 'guided',
      promptTitle: 'What situation took up your energy today that sits outside your direct control?',
      content:
        'Waiting on someone else’s timeline. Naming it on paper immediately made the tension feel lighter.',
      mood: 'Grounded',
      guidedDay: 1,
    },
    {
      id: 'seed-4',
      dateKey: d5,
      createdAt: isoFor(-5, 19),
      period: 'evening',
      promptTitle: 'What is one quiet moment you noticed today?',
      content:
        'A slow walk after rain when the street felt unhurried and crisp.',
      mood: 'Calm',
    },
  ];

  const breathingSessions: BreathingSession[] = [
    {
      id: 'breath-seed-1',
      dateKey: d1,
      completedAt: isoFor(-1, 18),
      technique: 'Box Breathing',
      durationMinutes: 3,
    },
    {
      id: 'breath-seed-2',
      dateKey: d4,
      completedAt: isoFor(-4, 17),
      technique: 'Box Breathing',
      durationMinutes: 3,
    },
    {
      id: 'breath-seed-3',
      dateKey: d6,
      completedAt: isoFor(-6, 8),
      technique: 'Coherent Breath',
      durationMinutes: 5,
    },
  ];

  return {
    userName: 'Maya',
    moodLogs,
    entries,
    breathingSessions,
  };
}

function loadState(): StillnessStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = buildSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<StillnessStoreState>;
    return {
      userName: parsed.userName || 'Maya',
      moodLogs: parsed.moodLogs || {},
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
      breathingSessions: Array.isArray(parsed.breathingSessions)
        ? parsed.breathingSessions
        : [],
    };
  } catch {
    return buildSeedState();
  }
}

export function useStillnessStore() {
  const [state, setState] = useState<StillnessStoreState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const todayKey = getDateKey(new Date());
  const todayMood = state.moodLogs[todayKey]?.mood ?? null;

  const activeDateKeys = useMemo(() => {
    const keys = new Set<string>();
    Object.keys(state.moodLogs).forEach((k) => keys.add(k));
    state.entries.forEach((e) => keys.add(e.dateKey));
    state.breathingSessions.forEach((b) => keys.add(b.dateKey));
    return keys;
  }, [state.moodLogs, state.entries, state.breathingSessions]);

  const streakDays = useMemo(() => {
    const now = new Date();
    let count = 0;
    // Start counting from today if active, otherwise from yesterday
    let offset = activeDateKeys.has(getDateKey(now)) ? 0 : -1;
    while (activeDateKeys.has(offsetDateKey(now, offset))) {
      count += 1;
      offset -= 1;
    }
    return count;
  }, [activeDateKeys]);

  const setMoodForToday = useCallback((mood: MoodType) => {
    const now = new Date();
    const key = getDateKey(now);
    setState((prev) => ({
      ...prev,
      moodLogs: {
        ...prev.moodLogs,
        [key]: {
          dateKey: key,
          mood,
          updatedAt: now.toISOString(),
        },
      },
    }));
  }, []);

  const addReflection = useCallback(
    (payload: {
      period: ReflectionPeriod;
      promptTitle: string;
      content: string;
      guidedDay?: number;
    }) => {
      const now = new Date();
      const key = getDateKey(now);
      const trimmed = payload.content.trim();
      if (!trimmed) return null;

      const entry: ReflectionEntry = {
        id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dateKey: key,
        createdAt: now.toISOString(),
        period: payload.period,
        promptTitle: payload.promptTitle,
        content: trimmed,
        mood: state.moodLogs[key]?.mood,
        guidedDay: payload.guidedDay,
      };

      setState((prev) => ({
        ...prev,
        entries: [entry, ...prev.entries],
      }));

      return entry;
    },
    [state.moodLogs]
  );

  const updateReflection = useCallback((id: string, content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      entries: prev.entries.map((entry) =>
        entry.id === id ? { ...entry, content: trimmed } : entry
      ),
    }));
  }, []);

  const deleteReflection = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      entries: prev.entries.filter((entry) => entry.id !== id),
    }));
  }, []);

  const logBreathingSession = useCallback(
    (technique: string, durationMinutes: number) => {
      const now = new Date();
      const key = getDateKey(now);
      const session: BreathingSession = {
        id: `breath-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dateKey: key,
        completedAt: now.toISOString(),
        technique,
        durationMinutes,
      };
      setState((prev) => ({
        ...prev,
        breathingSessions: [session, ...prev.breathingSessions],
      }));
      return session;
    },
    []
  );

  const setUserName = useCallback((name: string) => {
    const cleaned = name.trim();
    if (!cleaned) return;
    setState((prev) => ({ ...prev, userName: cleaned }));
  }, []);

  return {
    state,
    todayKey,
    todayMood,
    streakDays,
    activeDateKeys,
    setMoodForToday,
    addReflection,
    updateReflection,
    deleteReflection,
    logBreathingSession,
    setUserName,
  };
}

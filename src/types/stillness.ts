export type NavTab = 'today' | 'journal' | 'breathe' | 'insights';

export type MoodType = 'Grounded' | 'Calm' | 'Grateful' | 'Restless' | 'Tired';

export type ReflectionPeriod = 'morning' | 'evening' | 'guided' | 'free';

export interface ReflectionEntry {
  id: string;
  dateKey: string; // YYYY-MM-DD in local time
  createdAt: string; // ISO timestamp
  period: ReflectionPeriod;
  promptTitle: string;
  content: string;
  mood?: MoodType;
  guidedDay?: number;
}

export interface MoodLog {
  dateKey: string;
  mood: MoodType;
  updatedAt: string;
}

export interface BreathingSession {
  id: string;
  dateKey: string;
  completedAt: string;
  technique: string;
  durationMinutes: number;
}

export interface QuoteItem {
  text: string;
  author: string;
}

export interface GuidedDayLesson {
  day: number;
  title: string;
  readingTime: string;
  lesson: string;
  prompt: string;
}

export interface StillnessStoreState {
  userName: string;
  moodLogs: Record<string, MoodLog>;
  entries: ReflectionEntry[];
  breathingSessions: BreathingSession[];
}

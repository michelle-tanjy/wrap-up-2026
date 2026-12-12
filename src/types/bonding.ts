export type AppPage = 'home' | 'ice-breaker' | 'dedication' | 'hope-2027';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  emoji: string;
}

export interface EmojiReflectionItem {
  id: string;
  name: string;
  emoji: string;
  moment: string;
  createdAt: string;
}

export interface DedicationNote {
  id: string;
  memberId: string;
  authorName: string;
  message: string;
  paperTone: 'ivory' | 'butter' | 'sage' | 'blush';
  tiltDeg: number;
  createdAt: string;
}

export interface HopeWordItem {
  id: string;
  name: string;
  word: string;
  createdAt: string;
}

export interface BondingEventState {
  iceBreakers: EmojiReflectionItem[];
  dedications: DedicationNote[];
  hopeWords: HopeWordItem[];
}

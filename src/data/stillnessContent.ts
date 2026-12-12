import { GuidedDayLesson, MoodType, QuoteItem } from '../types/stillness';

export const MOOD_OPTIONS: MoodType[] = [
  'Grounded',
  'Calm',
  'Grateful',
  'Restless',
  'Tired',
];

export const DAILY_PROMPTS = {
  morning: {
    kicker: 'Morning Intention',
    title: 'What is one thing within your control that deserves your focus today?',
    subtitle: 'Set a clear, calm intention before the day speeds up.',
    duration: '~2 min',
  },
  evening: {
    kicker: 'Evening Reflection',
    title: 'What is one quiet moment you noticed today?',
    subtitle: 'A two-minute evening check-in to ground your thoughts before rest.',
    duration: '~2 min',
  },
} as const;

export const EXTRA_JOURNAL_PROMPTS: string[] = [
  'What is one quiet moment you noticed today?',
  'What is one thing within your control that deserves your focus today?',
  'Where did you feel most at ease in your body today?',
  'What expectation can you set down before tomorrow begins?',
  'Who or what brought an unexpected sense of steadiness this week?',
];

export const DAILY_QUOTES: QuoteItem[] = [
  {
    text: 'We suffer more often in imagination than in reality.',
    author: 'Seneca',
  },
  {
    text: 'You have power over your mind — not outside events. Realize this, and you will find strength.',
    author: 'Marcus Aurelius',
  },
  {
    text: 'Smile, breathe, and go slowly.',
    author: 'Thich Nhat Hanh',
  },
  {
    text: 'Do not spoil what you have by desiring what you have not.',
    author: 'Epicurus',
  },
  {
    text: 'Nature does not hurry, yet everything is accomplished.',
    author: 'Lao Tzu',
  },
];

export const GUIDED_SERIES = {
  title: 'Letting Go of Control',
  subtitle: '5-day guided journal · 4 min',
  description:
    'A five-day reflection series on distinguishing what belongs to your effort from what belongs to chance.',
  days: [
    {
      day: 1,
      title: 'Notice What You Cannot Steer',
      readingTime: '4 min',
      lesson:
        'Much of our daily friction comes from rehearsing outcomes we do not govern — other people’s moods, weather, or timing. Calm begins the moment we name the boundary between our effort and everything else.',
      prompt: 'What situation took up your energy today that sits outside your direct control?',
    },
    {
      day: 2,
      title: 'Separate Effort From Outcome',
      readingTime: '4 min',
      lesson:
        'An archer can refine stance, breath, and release, yet once the arrow leaves the bow, the wind decides. When you anchor your satisfaction in care rather than applause, steadiness follows.',
      prompt: 'Where can you take pride in how you showed up, regardless of the final result?',
    },
    {
      day: 3,
      title: 'The Weight of Unnecessary Urgency',
      readingTime: '4 min',
      lesson:
        'Not every message, thought, or unfinished task requires immediate speed. Slowing your pace by ten percent often reveals which urgencies were merely habits of tension.',
      prompt: 'What felt urgent earlier today that actually deserves patience instead?',
    },
    {
      day: 4,
      title: 'Returning to the Present Breath',
      readingTime: '4 min',
      lesson:
        'Notice how the mind travels forward to brace for tomorrow or backward to replay yesterday. Your breath only ever happens right now — a quiet doorway back into the room you are standing in.',
      prompt: 'Describe three sensory details around you right now that bring you back to this moment.',
    },
    {
      day: 5,
      title: 'Trusting Quiet Consistency',
      readingTime: '4 min',
      lesson:
        'Stillness is rarely built in grand retreats; it grows through small, unhurried pauses repeated across ordinary days. Letting go is not resignation — it is making room for clarity.',
      prompt: 'What small daily pause do you want to carry forward into next week?',
    },
  ] satisfies GuidedDayLesson[],
};

export interface BreathingPreset {
  id: string;
  name: string;
  description: string;
  phases: { label: string; seconds: number }[];
  defaultMinutes: number;
}

export const BREATHING_PRESETS: BreathingPreset[] = [
  {
    id: 'box',
    name: 'Box Breathing',
    description: '4·4·4·4 steady cadence to calm your nervous system',
    phases: [
      { label: 'Inhale', seconds: 4 },
      { label: 'Hold', seconds: 4 },
      { label: 'Exhale', seconds: 4 },
      { label: 'Hold', seconds: 4 },
    ],
    defaultMinutes: 3,
  },
  {
    id: 'wind-down',
    name: '4·7·8 Wind Down',
    description: 'Extended exhale to release tension before rest',
    phases: [
      { label: 'Inhale', seconds: 4 },
      { label: 'Hold', seconds: 7 },
      { label: 'Exhale', seconds: 8 },
    ],
    defaultMinutes: 3,
  },
  {
    id: 'coherent',
    name: 'Coherent Breath',
    description: 'Smooth 5-second rhythm for quiet clarity',
    phases: [
      { label: 'Inhale', seconds: 5 },
      { label: 'Exhale', seconds: 5 },
    ],
    defaultMinutes: 5,
  },
];

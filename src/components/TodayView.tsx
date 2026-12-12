import { useState } from 'react';
import { BookOpen, Check, ChevronRight, Quote, RotateCw, Wind } from 'lucide-react';
import {
  DAILY_PROMPTS,
  DAILY_QUOTES,
  GUIDED_SERIES,
  MOOD_OPTIONS,
} from '../data/stillnessContent';
import { MoodType, ReflectionEntry } from '../types/stillness';

interface TodayViewProps {
  userName: string;
  todayMood: MoodType | null;
  lastSavedEntry: ReflectionEntry | null;
  guidedDaysCompleted: number;
  onSelectMood: (mood: MoodType) => void;
  onOpenComposer: (options: {
    period: 'morning' | 'evening';
    promptTitle: string;
  }) => void;
  onOpenBreathe: () => void;
  onOpenGuidedSeries: () => void;
  onOpenJournal: () => void;
}

function getGreetingPrefix(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function TodayView({
  userName,
  todayMood,
  lastSavedEntry,
  guidedDaysCompleted,
  onSelectMood,
  onOpenComposer,
  onOpenBreathe,
  onOpenGuidedSeries,
  onOpenJournal,
}: TodayViewProps) {
  const now = new Date();
  const initialTab: 'morning' | 'evening' = now.getHours() < 12 ? 'morning' : 'evening';
  const [reflectionTab, setReflectionTab] = useState<'morning' | 'evening'>(initialTab);
  const [quoteIndex, setQuoteIndex] = useState(0);

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(now);

  const greeting = `${getGreetingPrefix(now.getHours())}, ${userName}`;
  const activePrompt = DAILY_PROMPTS[reflectionTab];
  const currentQuote = DAILY_QUOTES[quoteIndex];

  const handleNextQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % DAILY_QUOTES.length);
  };

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
      {/* Primary Column: Greeting, Mood Check-in, Daily Reflection */}
      <div className="flex flex-col gap-6 lg:col-span-7">
        {/* Greeting & Date */}
        <section className="flex flex-col gap-1 pt-1">
          <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
            {formattedDate}
          </span>
          <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-bold lg:text-[36px] lg:leading-[44px] lg:tracking-[-0.4px] text-light-on-surface text-balance">
            {greeting}
          </h1>
        </section>

        {/* Quick Mood Check-In */}
        <section className="flex flex-col gap-3" aria-labelledby="mood-heading">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="mood-heading"
              className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface"
            >
              How are you feeling?
            </h2>
            <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
              {todayMood ? `Logged · ${todayMood}` : 'Tap to log'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Current mood">
            {MOOD_OPTIONS.map((mood) => {
              const isSelected = todayMood === mood;
              return (
                <button
                  key={mood}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectMood(mood)}
                  className={`inline-flex items-center justify-center min-h-[40px] rounded-full px-4 py-2 font-body text-[12px] leading-[16px] font-semibold border transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  {mood}
                </button>
              );
            })}
          </div>
        </section>

        {/* Daily Reflection Prompt with Morning / Evening Switcher */}
        <section className="flex flex-col gap-3" aria-label="Daily reflection">
          <div
            role="tablist"
            aria-label="Reflection time"
            className="inline-flex self-start items-center rounded-full bg-light-surface-container p-1 gap-1"
          >
            <button
              role="tab"
              id="tab-morning"
              type="button"
              aria-selected={reflectionTab === 'morning'}
              aria-controls="panel-reflection"
              onClick={() => setReflectionTab('morning')}
              className={`min-h-[36px] rounded-full px-4 py-1.5 font-body text-[12px] leading-[16px] font-semibold transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                reflectionTab === 'morning'
                  ? 'bg-light-surface-container-lowest text-light-on-surface'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Morning
            </button>
            <button
              role="tab"
              id="tab-evening"
              type="button"
              aria-selected={reflectionTab === 'evening'}
              aria-controls="panel-reflection"
              onClick={() => setReflectionTab('evening')}
              className={`min-h-[36px] rounded-full px-4 py-1.5 font-body text-[12px] leading-[16px] font-semibold transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                reflectionTab === 'evening'
                  ? 'bg-light-surface-container-lowest text-light-on-surface'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Evening
            </button>
          </div>

          <div
            role="tabpanel"
            id="panel-reflection"
            aria-labelledby={reflectionTab === 'morning' ? 'tab-morning' : 'tab-evening'}
          >
            <article className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 lg:p-6 flex flex-col gap-4">
              <header className="flex flex-col gap-1">
                <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
                  {activePrompt.kicker}
                </span>
                <h3 className="font-headline text-[20px] leading-[26px] tracking-[-0.1px] font-bold text-light-on-surface text-balance">
                  {activePrompt.title}
                </h3>
              </header>
              <div>
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
                  {activePrompt.subtitle}
                </p>
              </div>
              <footer className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onOpenComposer({
                      period: reflectionTab,
                      promptTitle: activePrompt.title,
                    })
                  }
                  className="inline-flex items-center justify-center min-h-[44px] rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-body text-[14px] leading-[20px] font-semibold transition-all duration-150 ease-out hover:bg-light-primary-container active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  Start Reflection
                </button>
                <span className="font-mono text-[12px] leading-[16px] font-medium text-light-on-surface-variant tabular-nums">
                  {activePrompt.duration}
                </span>
              </footer>
            </article>
          </div>
        </section>

        {/* Saved Entry Confirmation */}
        {lastSavedEntry && (
          <section
            aria-live="polite"
            className="rounded-[20px] bg-light-surface-container border border-light-outline-variant p-4 flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-body text-[12px] leading-[16px] font-semibold text-success">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Reflection saved
              </span>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[12px] leading-[16px] font-medium text-light-on-surface-variant tabular-nums">
                  Just now
                </span>
                <button
                  type="button"
                  onClick={onOpenJournal}
                  className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface underline underline-offset-2 hover:text-light-secondary transition-colors whitespace-nowrap shrink-0"
                >
                  View journal
                </button>
              </div>
            </div>
            <p className="font-body text-[14px] leading-[20px] text-light-on-surface text-pretty line-clamp-2">
              {lastSavedEntry.content}
            </p>
          </section>
        )}
      </div>

      {/* Secondary Column: Daily Quote & Mindful Practices */}
      <div className="flex flex-col gap-6 lg:col-span-5 lg:pt-2">
        {/* Daily Quote Card */}
        <section aria-label="Daily quote">
          <article className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 lg:p-6 flex flex-col gap-3.5">
            <header className="flex items-center justify-between gap-2">
              <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
                Daily Quote
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleNextQuote}
                  aria-label="Next daily quote"
                  title="Next quote"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <Quote className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
              </div>
            </header>
            <div>
              <p className="font-body text-[16px] leading-[24px] text-light-on-surface text-pretty">
                “{currentQuote.text}”
              </p>
            </div>
            <footer>
              <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
                — {currentQuote.author}
              </span>
            </footer>
          </article>
        </section>

        {/* Guided Practices */}
        <section className="flex flex-col gap-3" aria-labelledby="practices-heading">
          <h2
            id="practices-heading"
            className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface"
          >
            Mindful practices
          </h2>

          <div className="grid grid-cols-1 gap-3">
            <button
              type="button"
              onClick={onOpenBreathe}
              className="w-full text-left rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-center justify-between gap-3 transition-colors duration-150 ease-out hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-light-surface-container flex items-center justify-center shrink-0">
                  <Wind className="w-[18px] h-[18px] text-light-on-surface" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <h3 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface">
                    Box Breathing
                  </h3>
                  <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant truncate">
                    3 min · Calm your nervous system
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-light-on-surface-variant shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenGuidedSeries}
              className="w-full text-left rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-center justify-between gap-3 transition-colors duration-150 ease-out hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-light-surface-container flex items-center justify-center shrink-0">
                  <BookOpen className="w-[18px] h-[18px] text-light-on-surface" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <h3 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface">
                    {GUIDED_SERIES.title}
                  </h3>
                  <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant truncate">
                    {guidedDaysCompleted > 0
                      ? `${guidedDaysCompleted}/5 days completed · 4 min`
                      : GUIDED_SERIES.subtitle}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-light-on-surface-variant shrink-0" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

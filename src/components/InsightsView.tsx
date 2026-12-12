import { useMemo } from 'react';
import { BookOpen, Check, ChevronRight } from 'lucide-react';
import { GUIDED_SERIES, MOOD_OPTIONS } from '../data/stillnessContent';
import { offsetDateKey } from '../hooks/useStillnessStore';
import {
  BreathingSession,
  MoodLog,
  MoodType,
  ReflectionEntry,
} from '../types/stillness';

interface InsightsViewProps {
  streakDays: number;
  entries: ReflectionEntry[];
  moodLogs: Record<string, MoodLog>;
  breathingSessions: BreathingSession[];
  activeDateKeys: Set<string>;
  guidedDaysCompleted: number;
  onOpenGuidedSeries: () => void;
}

export function InsightsView({
  streakDays,
  entries,
  moodLogs,
  breathingSessions,
  activeDateKeys,
  guidedDaysCompleted,
  onOpenGuidedSeries,
}: InsightsViewProps) {
  const totalMinutes = useMemo(
    () => breathingSessions.reduce((sum, s) => sum + s.durationMinutes, 0),
    [breathingSessions]
  );

  const moodBreakdown = useMemo(() => {
    const counts: Record<MoodType, number> = {
      Grounded: 0,
      Calm: 0,
      Grateful: 0,
      Restless: 0,
      Tired: 0,
    };
    const allLogs = Object.values(moodLogs);
    allLogs.forEach((log) => {
      if (log.mood in counts) {
        counts[log.mood] += 1;
      }
    });
    const total = allLogs.length;
    return MOOD_OPTIONS.map((mood) => ({
      mood,
      count: counts[mood],
      percent: total > 0 ? Math.round((counts[mood] / total) * 100) : 0,
    }));
  }, [moodLogs]);

  const recentFourteenDays = useMemo(() => {
    const now = new Date();
    const list: { dateKey: string; dayShort: string; dayNum: string; active: boolean }[] = [];
    for (let i = 13; i >= 0; i--) {
      const key = offsetDateKey(now, -i);
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      list.push({
        dateKey: key,
        dayShort: new Intl.DateTimeFormat('en-US', { weekday: 'narrow' }).format(d),
        dayNum: String(d.getDate()),
        active: activeDateKeys.has(key),
      });
    }
    return list;
  }, [activeDateKeys]);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-1 pt-1">
        <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
          Patterns &amp; Consistency
        </span>
        <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-bold lg:text-[32px] lg:leading-[40px] text-light-on-surface text-balance">
          Quiet momentum
        </h1>
      </section>

      {/* 4-Metric Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <article className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-1">
          <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
            Current Streak
          </span>
          <span className="font-headline text-[28px] leading-[34px] font-bold text-light-on-surface tabular-nums">
            {streakDays}d
          </span>
        </article>

        <article className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-1">
          <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
            Reflections
          </span>
          <span className="font-headline text-[28px] leading-[34px] font-bold text-light-on-surface tabular-nums">
            {entries.length}
          </span>
        </article>

        <article className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-1">
          <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
            Mindful Minutes
          </span>
          <span className="font-headline text-[28px] leading-[34px] font-bold text-light-on-surface tabular-nums">
            {totalMinutes}m
          </span>
        </article>

        <article className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-1">
          <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
            Active Days
          </span>
          <span className="font-headline text-[28px] leading-[34px] font-bold text-light-on-surface tabular-nums">
            {activeDateKeys.size}
          </span>
        </article>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mood Patterns */}
        <section className="lg:col-span-6 rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface">
              Mood landscape
            </h2>
            <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
              {Object.keys(moodLogs).length} check-ins
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {moodBreakdown.map((row) => (
              <div key={row.mood} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-body font-medium text-light-on-surface">
                    {row.mood}
                  </span>
                  <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                    {row.count} · {row.percent}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className="h-full rounded-full bg-light-primary transition-all duration-300"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 14-Day Rhythm & Guided Series */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <section className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface">
                14-day rhythm
              </h2>
              <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                {recentFourteenDays.filter((d) => d.active).length}/14 days
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {recentFourteenDays.map((day) => (
                <div
                  key={day.dateKey}
                  className="flex flex-col items-center gap-1.5 py-1"
                >
                  <span className="font-body text-[11px] font-medium text-light-on-surface-variant">
                    {day.dayShort}
                  </span>
                  <div
                    title={`${day.dateKey}${day.active ? ' · Practiced' : ''}`}
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-mono text-[12px] tabular-nums border ${
                      day.active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant'
                    }`}
                  >
                    {day.active ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      day.dayNum
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Guided Series Card */}
          <button
            type="button"
            onClick={onOpenGuidedSeries}
            className="w-full text-left rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex items-center justify-between gap-3 hover:bg-light-surface-container-low transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-light-surface-container flex items-center justify-center shrink-0">
                <BookOpen className="w-[18px] h-[18px] text-light-on-surface" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-body text-[16px] font-semibold text-light-on-surface">
                  {GUIDED_SERIES.title}
                </span>
                <span className="font-body text-[13px] text-light-on-surface-variant tabular-nums">
                  {guidedDaysCompleted} of 5 days completed
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-light-on-surface-variant shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

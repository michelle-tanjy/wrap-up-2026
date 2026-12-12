import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, X } from 'lucide-react';
import { getDateKey } from '../hooks/useStillnessStore';
import { BreathingSession, MoodLog, ReflectionEntry } from '../types/stillness';

interface CalendarModalProps {
  isOpen: boolean;
  streakDays: number;
  userName: string;
  activeDateKeys: Set<string>;
  moodLogs: Record<string, MoodLog>;
  entries: ReflectionEntry[];
  breathingSessions: BreathingSession[];
  onUpdateUserName: (name: string) => void;
  onClose: () => void;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function CalendarModal({
  isOpen,
  streakDays,
  userName,
  activeDateKeys,
  moodLogs,
  entries,
  breathingSessions,
  onUpdateUserName,
  onClose,
}: CalendarModalProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(getDateKey(today));
  const [nameInput, setNameInput] = useState(userName);

  useEffect(() => {
    if (isOpen) {
      const now = new Date();
      setViewYear(now.getFullYear());
      setViewMonth(now.getMonth());
      setSelectedKey(getDateKey(now));
      setNameInput(userName);
    }
  }, [isOpen, userName]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(viewYear, viewMonth, 1));
  }, [viewYear, viewMonth]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: { day: number | null; key: string | null }[] = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null, key: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const key = getDateKey(new Date(viewYear, viewMonth, d));
      cells.push({ day: d, key });
    }
    return cells;
  }, [viewYear, viewMonth]);

  if (!isOpen) return null;

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedMood = moodLogs[selectedKey]?.mood;
  const selectedEntries = entries.filter((e) => e.dateKey === selectedKey);
  const selectedBreathMins = breathingSessions
    .filter((b) => b.dateKey === selectedKey)
    .reduce((sum, b) => sum + b.durationMinutes, 0);

  return (
    <div
      className="fixed inset-0 bg-light-on-surface/40 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="calendar-modal-title"
        className="w-full max-w-[460px] max-h-[90vh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] bg-light-surface-container-lowest border-t sm:border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-5 shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2
              id="calendar-modal-title"
              className="font-headline text-[20px] leading-[26px] font-bold text-light-on-surface"
            >
              Mindfulness Calendar
            </h2>
            <span className="inline-flex items-center gap-1 font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
              <Flame className="w-3.5 h-3.5 text-light-on-surface" aria-hidden="true" />
              {streakDays}d streak
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high transition-colors"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between">
          <span className="font-body text-[15px] font-semibold text-light-on-surface">
            {monthLabel}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-light-surface-container text-light-on-surface"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-light-surface-container text-light-on-surface"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-7 text-center">
            {WEEKDAYS.map((w, idx) => (
              <span
                key={`${w}-${idx}`}
                className="font-body text-[11px] font-semibold text-light-on-surface-variant py-1"
              >
                {w}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.key) {
                return <div key={`empty-${idx}`} className="h-10" />;
              }
              const isSelected = cell.key === selectedKey;
              const isActive = activeDateKeys.has(cell.key);
              const isToday = cell.key === getDateKey(today);

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedKey(cell.key!)}
                  className={`relative h-10 rounded-full flex flex-col items-center justify-center font-mono text-[13px] tabular-nums transition-colors ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : isActive
                      ? 'bg-light-surface-container text-light-on-surface font-semibold hover:bg-light-surface-container-high'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                  } ${isToday && !isSelected ? 'ring-1 ring-light-primary' : ''}`}
                >
                  <span>{cell.day}</span>
                  {isActive && !isSelected && (
                    <span
                      className="w-1 h-1 rounded-full bg-light-primary mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Summary */}
        <div className="rounded-[16px] bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
              {selectedKey}
            </span>
            <span className="font-body text-[12px] font-semibold text-light-on-surface">
              {selectedMood ? `Mood · ${selectedMood}` : 'No mood logged'}
            </span>
          </div>

          {selectedEntries.length === 0 && selectedBreathMins === 0 ? (
            <p className="font-body text-[13px] text-light-on-surface-variant">
              No reflections or breathing sessions recorded on this day.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {selectedBreathMins > 0 && (
                <p className="font-body text-[13px] text-light-on-surface">
                  Breathwork: {selectedBreathMins} min practiced
                </p>
              )}
              {selectedEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="pt-2 border-t border-light-outline-variant/60 flex flex-col gap-0.5"
                >
                  <span className="font-body text-[12px] font-semibold text-light-on-surface">
                    {entry.promptTitle}
                  </span>
                  <p className="font-body text-[13px] text-light-on-surface-variant line-clamp-2">
                    {entry.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Subtle Name Personalization */}
        <div className="flex items-center justify-between gap-3 pt-1 border-t border-light-outline-variant/60">
          <label
            htmlFor="stillness-name-input"
            className="font-body text-[13px] font-medium text-light-on-surface-variant shrink-0"
          >
            Greeting name
          </label>
          <div className="flex items-center gap-2">
            <input
              id="stillness-name-input"
              type="text"
              maxLength={24}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onBlur={() => onUpdateUserName(nameInput)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  onUpdateUserName(nameInput);
                }
              }}
              className="w-32 rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1.5 font-body text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

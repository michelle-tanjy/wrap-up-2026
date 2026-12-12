import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { GUIDED_SERIES } from '../data/stillnessContent';
import { ReflectionEntry } from '../types/stillness';

interface GuidedSeriesModalProps {
  isOpen: boolean;
  entries: ReflectionEntry[];
  onClose: () => void;
  onSaveGuidedEntry: (payload: {
    day: number;
    promptTitle: string;
    content: string;
  }) => void;
}

export function GuidedSeriesModal({
  isOpen,
  entries,
  onClose,
  onSaveGuidedEntry,
}: GuidedSeriesModalProps) {
  const completedDaysMap = useMemo(() => {
    const map = new Map<number, ReflectionEntry>();
    entries.forEach((entry) => {
      if (entry.period === 'guided' && entry.guidedDay) {
        if (!map.has(entry.guidedDay)) {
          map.set(entry.guidedDay, entry);
        }
      }
    });
    return map;
  }, [entries]);

  const initialDay = useMemo(() => {
    for (let d = 1; d <= 5; d++) {
      if (!completedDaysMap.has(d)) return d;
    }
    return 1;
  }, [completedDaysMap]);

  const [selectedDay, setSelectedDay] = useState<number>(initialDay);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedDay(initialDay);
      setDraft('');
      setError('');
    }
  }, [isOpen, initialDay]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const lesson = GUIDED_SERIES.days.find((d) => d.day === selectedDay) ?? GUIDED_SERIES.days[0];
  const existingEntry = completedDaysMap.get(selectedDay);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) {
      setError('Write a brief response to complete this day.');
      return;
    }
    onSaveGuidedEntry({
      day: selectedDay,
      promptTitle: lesson.prompt,
      content: trimmed,
    });
    setDraft('');
    setError('');
  };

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
        aria-labelledby="guided-series-title"
        className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] bg-light-surface-container-lowest border-t sm:border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-5 shadow-xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
              5-Day Guided Journal
            </span>
            <h2
              id="guided-series-title"
              className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface text-balance"
            >
              {GUIDED_SERIES.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guided journal"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high transition-colors shrink-0"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        {/* Day Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Series days">
          {GUIDED_SERIES.days.map((dayItem) => {
            const isSelected = dayItem.day === selectedDay;
            const isDone = completedDaysMap.has(dayItem.day);
            return (
              <button
                key={dayItem.day}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedDay(dayItem.day);
                  setDraft('');
                  setError('');
                }}
                className={`inline-flex items-center gap-1.5 min-h-[38px] rounded-full px-3.5 py-1.5 font-body text-[12px] font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                }`}
              >
                {isDone && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>Day {dayItem.day}</span>
              </button>
            );
          })}
        </div>

        {/* Lesson Reading */}
        <div className="rounded-[16px] bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-headline text-[17px] leading-[22px] font-bold text-light-on-surface">
              {lesson.day}. {lesson.title}
            </h3>
            <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums shrink-0">
              {lesson.readingTime}
            </span>
          </div>
          <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
            {lesson.lesson}
          </p>
        </div>

        {/* Guided Prompt & Existing or New Reflection */}
        <div className="flex flex-col gap-3">
          <p className="font-body text-[15px] leading-[22px] font-semibold text-light-on-surface">
            {lesson.prompt}
          </p>

          {existingEntry && (
            <div className="rounded-[16px] bg-light-surface-container border border-light-outline-variant p-4 flex flex-col gap-1.5">
              <span className="inline-flex items-center gap-1.5 font-body text-[12px] font-semibold text-success">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Day {selectedDay} completed
              </span>
              <p className="font-body text-[14px] leading-[20px] text-light-on-surface whitespace-pre-wrap">
                {existingEntry.content}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
            <textarea
              rows={3}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                existingEntry
                  ? 'Add another reflection for this day...'
                  : 'Write your Day ' + selectedDay + ' reflection...'
              }
              className="w-full rounded-[16px] bg-light-surface-container-low border border-light-outline-variant p-3.5 font-body text-[14px] leading-[20px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
            {error && (
              <p className="font-body text-[12px] font-medium text-light-error">
                {error}
              </p>
            )}
            <div className="flex items-center justify-end gap-2">
              <button
                type="submit"
                className="inline-flex items-center justify-center min-h-[44px] rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-body text-[14px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
              >
                Save Day {selectedDay} Reflection
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

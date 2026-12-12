import { FormEvent, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { HopeWordItem } from '../types/bonding';
import { PageWithSideSheet } from './PageWithSideSheet';

interface Hope2027PageProps {
  words: HopeWordItem[];
  defaultName: string;
  onShare: (payload: { name: string; word: string }) => Promise<unknown>;
  onBack: () => void;
}

interface GroupedWord {
  key: string;
  label: string;
  count: number;
  authors: string[];
  latestAt: string;
}

export function Hope2027Page({
  words,
  defaultName,
  onShare,
  onBack,
}: Hope2027PageProps) {
  const [name, setName] = useState(defaultName);
  const [wordInput, setWordInput] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justShared, setJustShared] = useState(false);
  const [selectedWordKey, setSelectedWordKey] = useState<string | null>(null);

  const groupedWords = useMemo<GroupedWord[]>(() => {
    const map = new Map<string, GroupedWord>();
    words.forEach((item) => {
      const normalized = item.word.trim().toLowerCase();
      if (!normalized) return;
      const existing = map.get(normalized);
      if (existing) {
        existing.count += 1;
        if (!existing.authors.includes(item.name)) {
          existing.authors.push(item.name);
        }
        existing.latestAt = item.createdAt;
      } else {
        const cleanDisplay =
          item.word.trim().charAt(0).toUpperCase() + item.word.trim().slice(1);
        map.set(normalized, {
          key: normalized,
          label: cleanDisplay,
          count: 1,
          authors: [item.name],
          latestAt: item.createdAt,
        });
      }
    });
    return Array.from(map.values());
  }, [words]);

  const activeWord =
    groupedWords.find((w) => w.key === selectedWordKey) ??
    groupedWords[groupedWords.length - 1] ??
    null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedWord = wordInput.trim();

    if (!trimmedName || !trimmedWord) {
      setError('Please enter both your Name and your 2027 word.');
      return;
    }

    const singleWord = trimmedWord.split(/\s+/)[0];

    setIsSubmitting(true);
    setError('');
    try {
      await onShare({ name: trimmedName, word: singleWord });
      setSelectedWordKey(singleWord.toLowerCase());
      setWordInput('');
      setJustShared(true);
      setTimeout(() => setJustShared(false), 2200);
    } finally {
      setIsSubmitting(false);
    }
  };

  const featuredContent = (
    <div className="flex flex-col justify-between gap-6 min-h-[420px]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-headline text-[19px] leading-[24px] font-normal text-light-on-surface">
            2027 Word Bubble
          </h2>
          <p className="font-body text-[13px] text-light-on-surface-variant">
            Hover or tap any word bubble to see who is carrying it into 2027.
          </p>
        </div>
        <span className="font-mono text-[12px] font-medium text-light-tertiary tabular-nums whitespace-nowrap shrink-0">
          {words.length} {words.length === 1 ? 'word' : 'words'}
        </span>
      </div>

      {/* Word Bubble Cloud */}
      {groupedWords.length === 0 ? (
        <div className="flex-1 flex items-center justify-center rounded-[16px] bg-light-surface-container-low border border-dashed border-light-outline p-8 text-center">
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Share your one word for 2027 in the side sheet to start the bubble.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-wrap items-center justify-center content-center gap-3 sm:gap-4 py-8 px-4 rounded-[16px] bg-light-surface-container-low border border-light-outline-variant">
          {groupedWords.map((group, idx) => {
            const isSelected = activeWord?.key === group.key;
            const isMulti = group.count > 1;
            const isPrimaryAccent = isMulti || idx === groupedWords.length - 1;

            const sizeClasses =
              group.count >= 3
                ? 'px-7 py-4 text-[26px] sm:text-[32px]'
                : group.count === 2
                ? 'px-6 py-3.5 text-[22px] sm:text-[26px]'
                : idx % 3 === 0
                ? 'px-5 py-3 text-[18px] sm:text-[20px]'
                : 'px-4 py-2.5 text-[15px] sm:text-[17px]';

            return (
              <button
                key={group.key}
                type="button"
                onMouseEnter={() => setSelectedWordKey(group.key)}
                onFocus={() => setSelectedWordKey(group.key)}
                onClick={() => setSelectedWordKey(group.key)}
                className={`rounded-full font-headline font-normal border transition-all duration-120 ease-out whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${sizeClasses} ${
                  isSelected || isPrimaryAccent
                    ? 'bg-light-primary text-light-on-primary border-light-primary shadow-sm scale-[1.03]'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline hover:border-light-primary hover:scale-[1.03]'
                }`}
              >
                <span>{group.label}</span>
                {group.count > 1 && (
                  <span className="ml-2 font-mono text-[12px] font-medium opacity-85 tabular-nums">
                    ×{group.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Word Detail Footer */}
      {activeWord && (
        <div
          aria-live="polite"
          className="rounded-[12px] bg-fp-blue-40 border border-fp-blue-100 p-4 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5">
            <span className="font-headline text-[17px] font-normal text-light-on-surface">
              “{activeWord.label}”
            </span>
            <span className="font-body text-[13px] text-light-on-surface-variant">
              Shared by {activeWord.authors.join(', ')}
            </span>
          </div>
          <span className="font-mono text-[12px] text-light-tertiary font-medium tabular-nums">
            {activeWord.count} {activeWord.count === 1 ? 'person' : 'people'}
          </span>
        </div>
      )}
    </div>
  );

  const sideSheetForm = (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="hope-name"
          className="font-body text-[12px] font-semibold text-light-on-surface"
        >
          Name
        </label>
        <input
          id="hope-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError('');
          }}
          placeholder="Your name"
          className="w-full min-h-[42px] rounded-[8px] bg-light-surface-container-low border border-light-outline px-3.5 py-2 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-bright focus:border-light-primary focus:outline-none transition-colors"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="hope-word"
          className="font-body text-[12px] font-semibold text-light-on-surface"
        >
          What's your word of 2027?
        </label>
        <input
          id="hope-word"
          type="text"
          maxLength={28}
          value={wordInput}
          onChange={(e) => {
            setWordInput(e.target.value);
            if (error) setError('');
          }}
          placeholder="One word (e.g. Clarity, Courage, Peace)"
          className="w-full min-h-[42px] rounded-[8px] bg-light-surface-container-low border border-light-outline px-3.5 py-2 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-bright focus:border-light-primary focus:outline-none transition-colors"
        />
      </div>

      {error && (
        <p className="font-body text-[12px] font-medium text-light-error">
          {error}
        </p>
      )}

      {justShared && (
        <div className="inline-flex items-center gap-1.5 font-body text-[12px] font-semibold text-success">
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          Added to the 2027 Word Bubble
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full min-h-[44px] rounded-[8px] bg-light-primary text-light-on-primary px-6 py-2.5 font-body text-[14px] font-semibold transition-colors duration-120 ease-out hover:bg-light-primary-container active:bg-fp-blue-700 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
      >
        {isSubmitting ? 'Sharing...' : 'Share'}
      </button>
    </form>
  );

  return (
    <PageWithSideSheet
      sectionKicker="03 · Hope for 2027"
      pageHeader="2027 Word of the Year"
      pageDescription="The new year is coming in fast. What's ONE word you give yourself to hold onto for 2027?"
      featuredContent={featuredContent}
      sideSheetForm={sideSheetForm}
      onBack={onBack}
    />
  );
}

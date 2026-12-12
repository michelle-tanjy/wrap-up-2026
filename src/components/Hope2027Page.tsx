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
          <h2 className="font-headline text-[18px] leading-[24px] font-normal text-tama-ink">
            2027 Word Bubble
          </h2>
          <p className="font-body text-[13px] text-tama-ink-muted">
            Hover or tap any word bubble to see who is carrying it into 2027.
          </p>
        </div>
        <span className="font-mono text-[12px] font-semibold text-tama-mint tabular-nums whitespace-nowrap shrink-0">
          {words.length} {words.length === 1 ? 'word' : 'words'}
        </span>
      </div>

      {/* Word Bubble Cloud (Tamagotchi LCD Screen) */}
      {groupedWords.length === 0 ? (
        <div className="tama-lcd-screen flex-1 flex flex-col items-center justify-center gap-3 rounded-[18px] border-2 border-tama-ink p-8 text-center">
          <svg
            width="44"
            height="44"
            viewBox="0 0 11 11"
            fill="none"
            aria-hidden="true"
            className="text-tama-ink opacity-75"
          >
            <rect x="5" y="0" width="1" height="2" fill="currentColor" />
            <rect x="5" y="9" width="1" height="2" fill="currentColor" />
            <rect x="0" y="5" width="2" height="1" fill="currentColor" />
            <rect x="9" y="5" width="2" height="1" fill="currentColor" />
            <rect x="2" y="2" width="1" height="1" fill="currentColor" />
            <rect x="8" y="2" width="1" height="1" fill="currentColor" />
            <rect x="2" y="8" width="1" height="1" fill="currentColor" />
            <rect x="8" y="8" width="1" height="1" fill="currentColor" />
            <rect x="4" y="4" width="3" height="3" fill="currentColor" />
          </svg>
          <p className="font-body text-[14px] font-semibold text-tama-ink max-w-sm">
            Share your one word for 2027 in the side sheet to start the bubble.
          </p>
        </div>
      ) : (
        <div className="tama-lcd-screen flex-1 flex flex-wrap items-center justify-center content-center gap-3 sm:gap-4 py-8 px-4 rounded-[18px] border-2 border-tama-ink">
          {groupedWords.map((group, idx) => {
            const isSelected = activeWord?.key === group.key;
            const isMulti = group.count > 1;
            const isPrimaryAccent = isMulti || idx === groupedWords.length - 1;

            const sizeClasses =
              group.count >= 3
                ? 'px-7 py-4 text-[24px] sm:text-[28px]'
                : group.count === 2
                ? 'px-6 py-3.5 text-[20px] sm:text-[24px]'
                : idx % 3 === 0
                ? 'px-5 py-3 text-[16px] sm:text-[18px]'
                : 'px-4 py-2.5 text-[14px] sm:text-[16px]';

            return (
              <button
                key={group.key}
                type="button"
                onMouseEnter={() => setSelectedWordKey(group.key)}
                onFocus={() => setSelectedWordKey(group.key)}
                onClick={() => setSelectedWordKey(group.key)}
                className={`rounded-full font-headline font-normal border-2 border-tama-ink transition-all duration-120 ease-out whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tama-berry ${sizeClasses} ${
                  isSelected || isPrimaryAccent
                    ? 'bg-tama-berry text-white shadow-[3px_3px_0px_#2A2F45] scale-[1.03]'
                    : 'bg-white text-tama-ink shadow-[2px_2px_0px_#2A2F45] hover:bg-tama-sunny-soft hover:scale-[1.03]'
                }`}
              >
                <span>{group.label}</span>
                {group.count > 1 && (
                  <span className="ml-2 font-mono text-[12px] font-semibold opacity-90 tabular-nums">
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
          className="rounded-[16px] bg-tama-sunny-soft/70 border-2 border-tama-ink p-4 flex flex-wrap items-center justify-between gap-2 shadow-[2px_2px_0px_#2A2F45]"
        >
          <div className="flex items-center gap-2.5">
            <span className="font-headline text-[16px] font-normal text-tama-ink">
              “{activeWord.label}”
            </span>
            <span className="font-body text-[13px] text-tama-ink-muted">
              Shared by {activeWord.authors.join(', ')}
            </span>
          </div>
          <span className="font-mono text-[12px] text-tama-mint font-semibold tabular-nums">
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
          className="font-body text-[12px] font-bold text-tama-ink"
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
          className="w-full min-h-[44px] rounded-[12px] bg-tama-lcd/45 border-2 border-tama-ink px-3.5 py-2 font-body text-[14px] text-tama-ink placeholder:text-tama-ink-muted focus:bg-white focus:border-tama-berry focus:outline-none transition-colors"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="hope-word"
          className="font-body text-[12px] font-bold text-tama-ink"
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
          className="w-full min-h-[44px] rounded-[12px] bg-tama-lcd/45 border-2 border-tama-ink px-3.5 py-2 font-body text-[14px] text-tama-ink placeholder:text-tama-ink-muted focus:bg-white focus:border-tama-berry focus:outline-none transition-colors"
        />
      </div>

      {error && (
        <p className="font-body text-[12px] font-semibold text-light-error">
          {error}
        </p>
      )}

      {justShared && (
        <div className="inline-flex items-center gap-1.5 font-body text-[12px] font-bold text-tama-mint">
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          Added to the 2027 Word Bubble
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full min-h-[46px] rounded-[12px] bg-tama-berry text-white border-2 border-tama-ink px-6 py-2.5 font-headline text-[13px] shadow-[0_3px_0_#2A2F45] transition-all duration-120 ease-out hover:bg-tama-berry-hover active:translate-y-[2px] active:shadow-[0_1px_0_#2A2F45] disabled:opacity-60 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tama-berry"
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

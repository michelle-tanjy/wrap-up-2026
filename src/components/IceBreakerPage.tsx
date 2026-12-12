import { FormEvent, useState } from 'react';
import { Check } from 'lucide-react';
import { EmojiReflectionItem } from '../types/bonding';
import { PageWithSideSheet } from './PageWithSideSheet';

interface IceBreakerPageProps {
  items: EmojiReflectionItem[];
  defaultName: string;
  onShare: (payload: { name: string; emoji: string; moment: string }) => Promise<unknown>;
  onBack: () => void;
}

const BUBBLE_SIZES = [
  'w-[74px] h-[74px] text-[32px]',
  'w-[86px] h-[86px] text-[38px]',
  'w-[78px] h-[78px] text-[34px]',
  'w-[92px] h-[92px] text-[40px]',
  'w-[80px] h-[80px] text-[36px]',
];

const BUBBLE_OFFSETS = [
  'translate-y-0',
  '-translate-y-2',
  'translate-y-2',
  '-translate-y-1',
  'translate-y-1.5',
];

export function IceBreakerPage({
  items,
  defaultName,
  onShare,
  onBack,
}: IceBreakerPageProps) {
  const [name, setName] = useState(defaultName);
  const [emoji, setEmoji] = useState('');
  const [moment, setMoment] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justShared, setJustShared] = useState(false);
  const [activeItem, setActiveItem] = useState<EmojiReflectionItem | null>(
    items[0] ?? null
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmoji = emoji.trim();
    const trimmedMoment = moment.trim();

    if (!trimmedName || !trimmedEmoji || !trimmedMoment) {
      setError('Please fill in your Name, an Emoji, and the 2026 moment.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const created = (await onShare({
        name: trimmedName,
        emoji: trimmedEmoji,
        moment: trimmedMoment,
      })) as EmojiReflectionItem | null;
      if (created) {
        setActiveItem(created);
      }
      setEmoji('');
      setMoment('');
      setJustShared(true);
      setTimeout(() => setJustShared(false), 2200);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inspectedItem =
    items.find((i) => i.id === hoveredId) ?? activeItem ?? items[items.length - 1] ?? null;

  const featuredContent = (
    <div className="flex flex-col justify-between gap-6 min-h-[420px]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-headline text-[19px] leading-[24px] font-normal text-light-on-surface">
            Our Bubble Board
          </h2>
          <p className="font-body text-[13px] text-light-on-surface-variant">
            Hover or tap any emoji bubble to read who shared it and their 2026 story.
          </p>
        </div>
        <span className="font-mono text-[12px] font-medium text-light-tertiary tabular-nums whitespace-nowrap shrink-0">
          {items.length} {items.length === 1 ? 'emoji' : 'emojis'}
        </span>
      </div>

      {/* Emoji Bubble Cluster */}
      {items.length === 0 ? (
        <div className="flex-1 flex items-center justify-center rounded-[16px] bg-light-surface-container-low border border-dashed border-light-outline p-8 text-center">
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Be the first to share your 2026 emoji reflection from the side sheet.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-wrap items-center justify-center content-center gap-4 sm:gap-5 py-6 px-2 rounded-[16px] bg-light-surface-container-low border border-light-outline-variant">
          {items.map((item, idx) => {
            const isHovered = hoveredId === item.id;
            const isSelected = activeItem?.id === item.id;
            const sizeClass = BUBBLE_SIZES[idx % BUBBLE_SIZES.length];
            const offsetClass = BUBBLE_OFFSETS[idx % BUBBLE_OFFSETS.length];

            return (
              <div key={item.id} className={`relative ${offsetClass}`}>
                <button
                  type="button"
                  onMouseEnter={() => {
                    setHoveredId(item.id);
                    setActiveItem(item);
                  }}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => {
                    setHoveredId(item.id);
                    setActiveItem(item);
                  }}
                  onBlur={() => setHoveredId(null)}
                  onClick={() => setActiveItem(item)}
                  aria-label={`${item.emoji} shared by ${item.name}: ${item.moment}`}
                  className={`${sizeClass} rounded-full flex items-center justify-center border transition-all duration-120 ease-out cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                    isHovered || isSelected
                      ? 'bg-light-primary border-light-primary scale-110 shadow-md'
                      : 'bg-light-surface-container-lowest border-light-outline hover:border-light-primary hover:scale-105'
                  }`}
                >
                  <span className="leading-none" aria-hidden="true">
                    {item.emoji}
                  </span>
                </button>

                {/* Hover Popover Card */}
                {isHovered && (
                  <div
                    role="tooltip"
                    className="pointer-events-none hidden sm:flex flex-col gap-1 absolute left-1/2 -translate-x-1/2 bottom-full mb-2.5 w-64 rounded-[12px] bg-fp-blue-700 text-light-on-primary p-3.5 shadow-lg z-20"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-[12px] font-semibold">
                        {item.name}
                      </span>
                      <span className="text-[16px] leading-none" aria-hidden="true">
                        {item.emoji}
                      </span>
                    </div>
                    <p className="font-body text-[13px] leading-[18px] text-light-on-primary/95 text-pretty line-clamp-3">
                      {item.moment}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Selected / Hovered Reflection Reader */}
      {inspectedItem && (
        <div
          aria-live="polite"
          className="rounded-[12px] bg-fp-blue-40 border border-fp-blue-100 p-4 flex items-start gap-3.5"
        >
          <div className="w-11 h-11 rounded-full bg-light-surface-container-lowest border border-fp-blue-100 flex items-center justify-center text-[22px] shrink-0">
            {inspectedItem.emoji}
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-body text-[13px] font-semibold text-light-on-surface">
              {inspectedItem.name}
            </span>
            <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
              {inspectedItem.moment}
            </p>
          </div>
        </div>
      )}
    </div>
  );

  const sideSheetForm = (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="ice-name"
          className="font-body text-[12px] font-semibold text-light-on-surface"
        >
          Name
        </label>
        <input
          id="ice-name"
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
          htmlFor="ice-emoji"
          className="font-body text-[12px] font-semibold text-light-on-surface"
        >
          Emoji
        </label>
        <input
          id="ice-emoji"
          type="text"
          value={emoji}
          onChange={(e) => {
            setEmoji(e.target.value);
            if (error) setError('');
          }}
          placeholder="Type your emoji here (e.g. 🚀)"
          className="w-full min-h-[42px] rounded-[8px] bg-light-surface-container-low border border-light-outline px-3.5 py-2 font-body text-[16px] text-light-on-surface placeholder:text-[14px] placeholder:text-light-on-surface-variant focus:bg-light-surface-bright focus:border-light-primary focus:outline-none transition-colors"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="ice-moment"
          className="font-body text-[12px] font-semibold text-light-on-surface"
        >
          What 2026 moment does it stand for?
        </label>
        <textarea
          id="ice-moment"
          rows={4}
          value={moment}
          onChange={(e) => {
            setMoment(e.target.value);
            if (error) setError('');
          }}
          placeholder="Share the story or feeling behind your emoji..."
          className="w-full rounded-[8px] bg-light-surface-container-low border border-light-outline p-3.5 font-body text-[14px] leading-[20px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-bright focus:border-light-primary focus:outline-none transition-colors"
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
          Added to the Emoji Bubble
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
      sectionKicker="01 · Ice Breaker"
      pageHeader="Emoji Reflections"
      pageDescription="Share your 2026 in emojis. Choose 1 from your top 3 most used emojis in Google chat to sum up your 2026 in the team. Whether positive or negative, share honestly so we can reflect and build better together!"
      featuredContent={featuredContent}
      sideSheetForm={sideSheetForm}
      onBack={onBack}
    />
  );
}

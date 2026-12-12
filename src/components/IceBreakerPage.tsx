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
          <h2 className="font-headline text-[18px] leading-[24px] font-normal text-tama-ink">
            Our Bubble Board
          </h2>
          <p className="font-body text-[13px] text-tama-ink-muted">
            Hover or tap any emoji bubble to read who shared it and their 2026 story.
          </p>
        </div>
        <span className="font-mono text-[12px] font-semibold text-tama-mint tabular-nums whitespace-nowrap shrink-0">
          {items.length} {items.length === 1 ? 'emoji' : 'emojis'}
        </span>
      </div>

      {/* Emoji Bubble Cluster (Tamagotchi LCD Screen) */}
      {items.length === 0 ? (
        <div className="tama-lcd-screen flex-1 flex flex-col items-center justify-center gap-3 rounded-[18px] border-2 border-tama-ink p-8 text-center">
          <svg
            width="44"
            height="48"
            viewBox="0 0 11 12"
            fill="none"
            aria-hidden="true"
            className="text-tama-ink opacity-75"
          >
            <rect x="4" y="0" width="3" height="1" fill="currentColor" />
            <rect x="2" y="1" width="2" height="1" fill="currentColor" />
            <rect x="7" y="1" width="2" height="1" fill="currentColor" />
            <rect x="1" y="2" width="1" height="2" fill="currentColor" />
            <rect x="9" y="2" width="1" height="2" fill="currentColor" />
            <rect x="0" y="4" width="1" height="5" fill="currentColor" />
            <rect x="10" y="4" width="1" height="5" fill="currentColor" />
            <rect x="1" y="9" width="1" height="2" fill="currentColor" />
            <rect x="9" y="9" width="1" height="2" fill="currentColor" />
            <rect x="2" y="11" width="7" height="1" fill="currentColor" />
            <rect x="3" y="5" width="1" height="2" fill="currentColor" />
            <rect x="7" y="5" width="1" height="2" fill="currentColor" />
            <rect x="4" y="8" width="3" height="1" fill="currentColor" />
          </svg>
          <p className="font-body text-[14px] font-semibold text-tama-ink max-w-sm">
            Be the first to share your 2026 emoji reflection from the side sheet.
          </p>
        </div>
      ) : (
        <div className="tama-lcd-screen flex-1 flex flex-wrap items-center justify-center content-center gap-4 sm:gap-5 py-6 px-3 rounded-[18px] border-2 border-tama-ink">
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
                  className={`${sizeClass} rounded-full flex items-center justify-center border-2 border-tama-ink transition-all duration-120 ease-out cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tama-berry ${
                    isHovered || isSelected
                      ? 'bg-tama-berry scale-110 shadow-[3px_3px_0px_#2A2F45]'
                      : 'bg-white shadow-[2px_2px_0px_#2A2F45] hover:bg-tama-sky-soft hover:scale-105'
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
                    className="pointer-events-none hidden sm:flex flex-col gap-1 absolute left-1/2 -translate-x-1/2 bottom-full mb-2.5 w-64 rounded-[14px] bg-tama-ink text-white border-2 border-tama-ink p-3.5 shadow-[3px_3px_0px_#E84A7F] z-20"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-headline text-[11px]">
                        {item.name}
                      </span>
                      <span className="text-[16px] leading-none" aria-hidden="true">
                        {item.emoji}
                      </span>
                    </div>
                    <p className="font-body text-[13px] leading-[18px] text-white/95 text-pretty line-clamp-3">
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
          className="rounded-[16px] bg-tama-sky-soft/65 border-2 border-tama-ink p-4 flex items-start gap-3.5 shadow-[2px_2px_0px_#2A2F45]"
        >
          <div className="w-11 h-11 rounded-[12px] bg-white border-2 border-tama-ink flex items-center justify-center text-[22px] shrink-0">
            {inspectedItem.emoji}
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-body text-[13px] font-bold text-tama-ink">
              {inspectedItem.name}
            </span>
            <p className="font-body text-[14px] leading-[20px] text-tama-ink-muted text-pretty">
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
          className="font-body text-[12px] font-bold text-tama-ink"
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
          className="w-full min-h-[44px] rounded-[12px] bg-tama-lcd/45 border-2 border-tama-ink px-3.5 py-2 font-body text-[14px] text-tama-ink placeholder:text-tama-ink-muted focus:bg-white focus:border-tama-berry focus:outline-none transition-colors"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="ice-emoji"
          className="font-body text-[12px] font-bold text-tama-ink"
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
          className="w-full min-h-[44px] rounded-[12px] bg-tama-lcd/45 border-2 border-tama-ink px-3.5 py-2 font-body text-[16px] text-tama-ink placeholder:text-[14px] placeholder:text-tama-ink-muted focus:bg-white focus:border-tama-berry focus:outline-none transition-colors"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="ice-moment"
          className="font-body text-[12px] font-bold text-tama-ink"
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
          className="w-full rounded-[12px] bg-tama-lcd/45 border-2 border-tama-ink p-3.5 font-body text-[14px] leading-[20px] text-tama-ink placeholder:text-tama-ink-muted focus:bg-white focus:border-tama-berry focus:outline-none transition-colors"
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
          Added to the Emoji Bubble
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
      sectionKicker="01 · Ice Breaker"
      pageHeader="Emoji Reflections"
      pageDescription="Share your 2026 in emojis. Choose 1 from your top 3 most used emojis in Google chat to sum up your 2026 in the team. Whether positive or negative, share honestly so we can reflect and build better together!"
      featuredContent={featuredContent}
      sideSheetForm={sideSheetForm}
      onBack={onBack}
    />
  );
}

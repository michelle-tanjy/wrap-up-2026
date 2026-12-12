import { useState } from 'react';
import { ChevronRight, Heart, Smile, Sparkles } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/teamData';
import { AppPage, BondingEventState } from '../types/bonding';

interface HomeViewProps {
  state: BondingEventState;
  attendeeName: string;
  onUpdateAttendeeName: (name: string) => void;
  onNavigate: (page: AppPage) => void;
}

export function HomeView({
  state,
  attendeeName,
  onUpdateAttendeeName,
  onNavigate,
}: HomeViewProps) {
  const [nameDraft, setNameDraft] = useState(attendeeName);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAttendeeName(nameDraft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
      {/* Left Intro & Attendee Join Column */}
      <div className="flex flex-col gap-6 lg:col-span-5">
        <section className="flex flex-col gap-1.5 pt-1">
          <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-light-primary">
            Tuesday · Dec 15
          </span>
          <h1 className="font-headline text-[26px] leading-[32px] tracking-[-0.2px] font-normal lg:text-[38px] lg:leading-[44px] lg:tracking-[-0.3px] text-light-on-surface text-balance">
            {attendeeName
              ? `Welcome, ${attendeeName}`
              : 'Year-End Team Gathering'}
          </h1>
          <p className="mt-1 font-body text-[15px] leading-[22px] text-light-on-surface-variant text-pretty">
            Pause together before the year closes. Pick a room below to reflect honestly on 2026, thank a teammate, and choose your word for 2027.
          </p>
        </section>

        {/* Join / Attendee Name Card */}
        <section
          aria-label="Event check-in"
          className="rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3 shadow-[0_1px_2px_rgba(51,51,51,0.04)]"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-body text-[15px] leading-[20px] font-semibold text-light-on-surface">
              Add your name
            </h2>
            {savedNotice && (
              <span className="font-body text-[12px] font-semibold text-success">
                Updated
              </span>
            )}
          </div>
          <form onSubmit={handleSaveName} className="flex items-center gap-2">
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Enter your name..."
              aria-label="Add your name"
              className="flex-1 min-w-0 min-h-[42px] rounded-[8px] bg-light-surface-container-low border border-light-outline px-3.5 py-2 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-bright focus:border-link-purple-500 focus:outline-none transition-colors"
            />
            <button
              type="submit"
              className="min-h-[42px] rounded-[8px] bg-link-purple-500 text-light-on-primary px-5 py-2 font-body text-[14px] font-semibold hover:bg-link-purple-600 active:bg-link-purple-700 transition-colors duration-120 ease-out whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link-purple-500"
            >
              Join
            </button>
          </form>
          <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
            We'll use this to pre-fill your name during the session.
          </p>
        </section>
      </div>

      {/* Right Column: 3 Main Sections */}
      <div className="flex flex-col gap-4 lg:col-span-7">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-body text-[17px] leading-[22px] font-bold text-light-on-surface">
            Session spaces
          </h2>
          <span className="font-body text-[12px] font-semibold text-light-on-surface-variant">
            Tap any space to enter
          </span>
        </div>

        {/* 1. Ice Breaker */}
        <button
          type="button"
          onClick={() => onNavigate('ice-breaker')}
          className="w-full text-left rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4 shadow-[0_1px_2px_rgba(51,51,51,0.04)] transition-colors duration-120 ease-out hover:bg-fp-blue-40 hover:border-fp-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary group"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-full bg-fp-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                <Smile className="w-5 h-5 text-fp-blue-500" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-fp-blue-500">
                  01 · Ice Breaker
                </span>
                <h3 className="font-headline text-[19px] leading-[24px] font-normal text-light-on-surface">
                  Emoji Reflections
                </h3>
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
                  Sum up your 2026 in the team with an emoji from your Google Chat top three and the moment behind it.
                </p>
              </div>
            </div>
            <ChevronRight
              className="w-5 h-5 text-light-on-surface-variant group-hover:text-light-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
              aria-hidden="true"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
            <div className="flex items-center gap-1.5 text-[18px]" aria-hidden="true">
              {state.iceBreakers.length === 0 ? (
                <span className="font-body text-[12px] font-semibold text-light-tertiary">
                  Ready for first reflection
                </span>
              ) : (
                state.iceBreakers.slice(-6).map((item) => (
                  <span key={item.id} className="leading-none">
                    {item.emoji}
                  </span>
                ))
              )}
            </div>
            <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
              {state.iceBreakers.length} shared
            </span>
          </div>
        </button>

        {/* 2. Dedication Board */}
        <button
          type="button"
          onClick={() => onNavigate('dedication')}
          className="w-full text-left rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4 shadow-[0_1px_2px_rgba(51,51,51,0.04)] transition-colors duration-120 ease-out hover:bg-fp-blue-40 hover:border-fp-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary group"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-full bg-shiraz-50 flex items-center justify-center shrink-0 mt-0.5">
                <Heart className="w-5 h-5 text-shiraz-500" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-shiraz-500">
                  02 · Dedication Board
                </span>
                <h3 className="font-headline text-[19px] leading-[24px] font-normal text-light-on-surface">
                  Thank your mates!
                </h3>
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
                  Tap a teammate’s card to flip open their cork board and read or pin notes of gratitude.
                </p>
              </div>
            </div>
            <ChevronRight
              className="w-5 h-5 text-light-on-surface-variant group-hover:text-light-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
              aria-hidden="true"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
            <div className="flex items-center gap-1.5 text-[18px]" aria-hidden="true">
              {TEAM_MEMBERS.slice(0, 6).map((member) => (
                <span key={member.id} className="leading-none">
                  {member.emoji}
                </span>
              ))}
            </div>
            <span className="font-mono text-[12px] font-medium text-light-tertiary tabular-nums whitespace-nowrap shrink-0">
              {TEAM_MEMBERS.length} teammates · {state.dedications.length} notes
            </span>
          </div>
        </button>

        {/* 3. Hope for 2027 */}
        <button
          type="button"
          onClick={() => onNavigate('hope-2027')}
          className="w-full text-left rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4 shadow-[0_1px_2px_rgba(51,51,51,0.04)] transition-colors duration-120 ease-out hover:bg-fp-blue-40 hover:border-fp-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary group"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-full bg-fp-orange-50 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-5 h-5 text-fp-orange-500" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-fp-orange-500">
                  03 · Looking ahead
                </span>
                <h3 className="font-headline text-[19px] leading-[24px] font-normal text-light-on-surface">
                  Our 2027
                </h3>
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
                  Add your single word for the year ahead and watch the team’s shared word bubble grow.
                </p>
              </div>
            </div>
            <ChevronRight
              className="w-5 h-5 text-light-on-surface-variant group-hover:text-light-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
              aria-hidden="true"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
            <div className="flex items-center gap-2 font-body text-[13px] font-medium text-light-on-surface truncate">
              {state.hopeWords.length === 0 ? (
                <span className="font-body text-[12px] font-semibold text-light-tertiary">
                  Ready for first word
                </span>
              ) : (
                state.hopeWords.slice(-4).map((w, idx) => (
                  <span key={w.id} className="inline-flex items-center gap-2">
                    {idx > 0 && <span className="text-light-on-surface-variant" aria-hidden="true">·</span>}
                    <span>{w.word}</span>
                  </span>
                ))
              )}
            </div>
            <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
              {state.hopeWords.length} words
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}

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
        <section className="flex flex-col gap-2 pt-1">
          <span className="font-headline text-[12px] leading-[16px] tracking-wide uppercase text-tama-berry">
            Tuesday · Dec 15
          </span>
          <h1 className="font-headline text-[24px] leading-[30px] tracking-tight font-normal lg:text-[32px] lg:leading-[40px] text-tama-ink text-balance">
            {attendeeName
              ? `Welcome, ${attendeeName}`
              : 'Year-End Team Gathering'}
          </h1>
          <p className="mt-0.5 font-body text-[15px] leading-[23px] text-tama-ink-muted text-pretty">
            Pause together before the year closes. Pick a room below to reflect honestly on 2026, thank a teammate, and choose your word for 2027.
          </p>
        </section>

        {/* Join / Attendee Name Card */}
        <section
          aria-label="Event check-in"
          className="rounded-[24px] bg-tama-shell-card border-2 border-tama-ink p-5 flex flex-col gap-3 shadow-[4px_4px_0px_#2A2F45]"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-body text-[15px] leading-[20px] font-bold text-tama-ink">
              Add your name
            </h2>
            {savedNotice && (
              <span className="font-headline text-[11px] text-tama-mint">
                Updated
              </span>
            )}
          </div>
          <form onSubmit={handleSaveName} className="flex items-center gap-2.5">
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Enter your name..."
              aria-label="Add your name"
              className="flex-1 min-w-0 min-h-[44px] rounded-[12px] bg-tama-lcd/45 border-2 border-tama-ink px-3.5 py-2 font-body text-[14px] text-tama-ink placeholder:text-tama-ink-muted focus:bg-white focus:border-tama-berry focus:outline-none transition-colors"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-[12px] bg-tama-berry text-white border-2 border-tama-ink px-5 py-2 font-headline text-[13px] shadow-[0_3px_0_#2A2F45] hover:bg-tama-berry-hover active:translate-y-[2px] active:shadow-[0_1px_0_#2A2F45] transition-all duration-120 ease-out whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tama-berry"
            >
              Join
            </button>
          </form>
          <p className="font-body text-[12px] leading-[18px] text-tama-ink-muted">
            We'll use this to pre-fill your name during the session.
          </p>
        </section>
      </div>

      {/* Right Column: 3 Main Sections */}
      <div className="flex flex-col gap-4 lg:col-span-7">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-headline text-[15px] leading-[22px] text-tama-ink">
            Session spaces
          </h2>
          <span className="font-body text-[12px] font-semibold text-tama-ink-muted">
            Tap any space to enter
          </span>
        </div>

        {/* 1. Ice Breaker */}
        <button
          type="button"
          onClick={() => onNavigate('ice-breaker')}
          className="w-full text-left rounded-[24px] bg-tama-shell-card border-2 border-tama-ink p-5 flex flex-col gap-4 shadow-[4px_4px_0px_#2A2F45] transition-all duration-120 ease-out hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#2A2F45] hover:bg-tama-sky-soft/35 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_#2A2F45] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tama-berry group"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-[14px] bg-tama-sky-soft border-2 border-tama-ink shadow-[2px_2px_0px_#2A2F45] flex items-center justify-center shrink-0 mt-0.5">
                <Smile className="w-5 h-5 text-tama-sky" strokeWidth={2.25} aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-headline text-[11px] leading-[16px] tracking-wide uppercase text-tama-sky">
                  01 · Ice Breaker
                </span>
                <h3 className="font-headline text-[18px] leading-[24px] font-normal text-tama-ink">
                  Emoji Reflections
                </h3>
                <p className="font-body text-[14px] leading-[20px] text-tama-ink-muted text-pretty">
                  Sum up your 2026 in the team with an emoji from your Google Chat top three and the moment behind it.
                </p>
              </div>
            </div>
            <ChevronRight
              className="w-5 h-5 text-tama-ink-muted group-hover:text-tama-berry group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
              aria-hidden="true"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t-2 border-dashed border-tama-ink/20">
            <div className="flex items-center gap-1.5 text-[18px]" aria-hidden="true">
              {state.iceBreakers.length === 0 ? (
                <span className="font-body text-[12px] font-bold text-tama-mint">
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
            <span className="font-mono text-[12px] font-semibold text-tama-ink-muted tabular-nums whitespace-nowrap shrink-0">
              {state.iceBreakers.length} shared
            </span>
          </div>
        </button>

        {/* 2. Dedication Board */}
        <button
          type="button"
          onClick={() => onNavigate('dedication')}
          className="w-full text-left rounded-[24px] bg-tama-shell-card border-2 border-tama-ink p-5 flex flex-col gap-4 shadow-[4px_4px_0px_#2A2F45] transition-all duration-120 ease-out hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#2A2F45] hover:bg-tama-berry-soft/35 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_#2A2F45] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tama-berry group"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-[14px] bg-tama-berry-soft border-2 border-tama-ink shadow-[2px_2px_0px_#2A2F45] flex items-center justify-center shrink-0 mt-0.5">
                <Heart className="w-5 h-5 text-tama-berry" strokeWidth={2.25} aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-headline text-[11px] leading-[16px] tracking-wide uppercase text-tama-berry">
                  02 · Dedication Board
                </span>
                <h3 className="font-headline text-[18px] leading-[24px] font-normal text-tama-ink">
                  Thank your mates!
                </h3>
                <p className="font-body text-[14px] leading-[20px] text-tama-ink-muted text-pretty">
                  Tap a teammate’s card to flip open their cork board and read or pin notes of gratitude.
                </p>
              </div>
            </div>
            <ChevronRight
              className="w-5 h-5 text-tama-ink-muted group-hover:text-tama-berry group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
              aria-hidden="true"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t-2 border-dashed border-tama-ink/20">
            <div className="flex items-center gap-1.5 text-[18px]" aria-hidden="true">
              {TEAM_MEMBERS.slice(0, 6).map((member) => (
                <span key={member.id} className="leading-none">
                  {member.emoji}
                </span>
              ))}
            </div>
            <span className="font-mono text-[12px] font-semibold text-tama-mint tabular-nums whitespace-nowrap shrink-0">
              {TEAM_MEMBERS.length} teammates · {state.dedications.length} notes
            </span>
          </div>
        </button>

        {/* 3. Hope for 2027 */}
        <button
          type="button"
          onClick={() => onNavigate('hope-2027')}
          className="w-full text-left rounded-[24px] bg-tama-shell-card border-2 border-tama-ink p-5 flex flex-col gap-4 shadow-[4px_4px_0px_#2A2F45] transition-all duration-120 ease-out hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#2A2F45] hover:bg-tama-sunny-soft/45 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_#2A2F45] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tama-berry group"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-[14px] bg-tama-sunny-soft border-2 border-tama-ink shadow-[2px_2px_0px_#2A2F45] flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-5 h-5 text-tama-sunny" strokeWidth={2.25} aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-headline text-[11px] leading-[16px] tracking-wide uppercase text-tama-sunny">
                  03 · Looking ahead
                </span>
                <h3 className="font-headline text-[18px] leading-[24px] font-normal text-tama-ink">
                  Our 2027
                </h3>
                <p className="font-body text-[14px] leading-[20px] text-tama-ink-muted text-pretty">
                  Add your single word for the year ahead and watch the team’s shared word bubble grow.
                </p>
              </div>
            </div>
            <ChevronRight
              className="w-5 h-5 text-tama-ink-muted group-hover:text-tama-berry group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
              aria-hidden="true"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t-2 border-dashed border-tama-ink/20">
            <div className="flex items-center gap-2 font-body text-[13px] font-semibold text-tama-ink truncate">
              {state.hopeWords.length === 0 ? (
                <span className="font-body text-[12px] font-bold text-tama-mint">
                  Ready for first word
                </span>
              ) : (
                state.hopeWords.slice(-4).map((w, idx) => (
                  <span key={w.id} className="inline-flex items-center gap-2">
                    {idx > 0 && <span className="text-tama-ink-muted" aria-hidden="true">·</span>}
                    <span>{w.word}</span>
                  </span>
                ))
              )}
            </div>
            <span className="font-mono text-[12px] font-semibold text-tama-ink-muted tabular-nums whitespace-nowrap shrink-0">
              {state.hopeWords.length} words
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}

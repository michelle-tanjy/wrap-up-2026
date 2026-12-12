import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Check, Pin, X } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/teamData';
import { DedicationNote, TeamMember } from '../types/bonding';
import { PageWithSideSheet } from './PageWithSideSheet';

interface DedicationBoardPageProps {
  dedications: DedicationNote[];
  defaultName: string;
  onShare: (payload: {
    memberId: string;
    authorName?: string;
    message: string;
  }) => Promise<unknown>;
  onBack: () => void;
}

const PAPER_BG: Record<DedicationNote['paperTone'], string> = {
  ivory: 'bg-[#FFFFFF] border-[#CCCCCC]',
  butter: 'bg-[#FFF6F0] border-[#FFC499]',
  sage: 'bg-[#F3FCF7] border-[#8CD9AE]',
  blush: 'bg-[#FFF5F8] border-[#F9A0B6]',
};

export function DedicationBoardPage({
  dedications,
  defaultName,
  onShare,
  onBack,
}: DedicationBoardPageProps) {
  const [selectedMemberId, setSelectedMemberId] = useState<string>(TEAM_MEMBERS[0].id);
  const [authorName, setAuthorName] = useState<string>(defaultName);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justPinnedFor, setJustPinnedFor] = useState<string | null>(null);

  const [flippingId, setFlippingId] = useState<string | null>(null);
  const [openBoardMember, setOpenBoardMember] = useState<TeamMember | null>(null);

  const [modalMessage, setModalMessage] = useState('');
  const [modalError, setModalError] = useState('');

  const notesByMember = useMemo(() => {
    const map = new Map<string, DedicationNote[]>();
    TEAM_MEMBERS.forEach((m) => map.set(m.id, []));
    dedications.forEach((note) => {
      const list = map.get(note.memberId);
      if (list) {
        list.push(note);
      }
    });
    return map;
  }, [dedications]);

  useEffect(() => {
    if (!openBoardMember) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenBoardMember(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [openBoardMember]);

  const handleOpenPolaroid = (member: TeamMember) => {
    setSelectedMemberId(member.id);
    setFlippingId(member.id);
    setModalMessage('');
    setModalError('');
    setTimeout(() => {
      setOpenBoardMember(member);
      setFlippingId(null);
    }, 280);
  };

  const handleSideSheetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setError('Please write your dedication before sharing.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      await onShare({
        memberId: selectedMemberId,
        authorName: authorName.trim() || 'A teammate',
        message: trimmed,
      });
      const targetName =
        TEAM_MEMBERS.find((m) => m.id === selectedMemberId)?.name ?? 'teammate';
      setMessage('');
      setJustPinnedFor(targetName);
      setTimeout(() => setJustPinnedFor(null), 2400);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModalPinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!openBoardMember) return;
    const trimmed = modalMessage.trim();
    if (!trimmed) {
      setModalError('Write a quick note to pin on the board.');
      return;
    }
    await onShare({
      memberId: openBoardMember.id,
      authorName: authorName.trim() || 'A teammate',
      message: trimmed,
    });
    setModalMessage('');
    setModalError('');
  };

  const featuredContent = (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-headline text-[19px] leading-[24px] font-normal text-light-on-surface">
            The Squad
          </h2>
          <p className="font-body text-[13px] text-light-on-surface-variant">
            Tap any teammate to flip open and view their dedications.
          </p>
        </div>
        <span className="font-mono text-[12px] font-medium text-light-tertiary tabular-nums whitespace-nowrap shrink-0">
          {dedications.length} notes
        </span>
      </div>

      {/* Squad Cards Grid (A-Z) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 py-1">
        {TEAM_MEMBERS.map((member) => {
          const memberNotes = notesByMember.get(member.id) ?? [];
          const isFlipping = flippingId === member.id;
          const isSelectedRecipient = selectedMemberId === member.id;

          return (
            <div key={member.id} className="polaroid-perspective">
              <button
                type="button"
                onClick={() => handleOpenPolaroid(member)}
                className={`polaroid-card-inner w-full text-left relative cursor-pointer transition-transform duration-120 ease-out hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                  isFlipping ? 'is-flipped' : ''
                }`}
              >
                {/* Card Front */}
                <div
                  className={`polaroid-face rounded-[16px] bg-light-surface-container-lowest p-4 border transition-colors flex flex-col justify-between gap-4 min-h-[144px] ${
                    isSelectedRecipient
                      ? 'border-light-primary bg-fp-blue-40'
                      : 'border-light-outline-variant hover:bg-fp-blue-40 hover:border-fp-blue-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="w-12 h-12 rounded-full bg-fp-blue-50 border border-fp-blue-100/70 flex items-center justify-center text-[24px] shrink-0"
                      aria-hidden="true"
                    >
                      {member.emoji}
                    </div>
                    <span className="font-mono text-[12px] font-medium text-light-tertiary tabular-nums whitespace-nowrap shrink-0">
                      {memberNotes.length}{' '}
                      {memberNotes.length === 1 ? 'note' : 'notes'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-body text-[16px] leading-[22px] font-bold text-light-on-surface truncate">
                      {member.name}
                    </span>
                    <span className="font-body text-[12px] leading-[16px] text-light-on-surface-variant line-clamp-2">
                      {member.role}
                    </span>
                  </div>
                </div>

                {/* Card Back (revealed mid-flip) */}
                <div className="polaroid-face polaroid-face-back absolute inset-0 rounded-[16px] bg-fp-blue-50 border border-fp-blue-100 p-4 flex flex-col items-center justify-center text-center gap-1.5">
                  <Pin className="w-4 h-4 text-shiraz-500" aria-hidden="true" />
                  <span className="font-headline text-[16px] font-normal text-light-on-surface">
                    {member.name}
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant">
                    Opening cork board...
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  const sideSheetForm = (
    <form onSubmit={handleSideSheetSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="ded-recipient"
          className="font-body text-[12px] font-semibold text-light-on-surface"
        >
          Choose teammate
        </label>
        <select
          id="ded-recipient"
          value={selectedMemberId}
          onChange={(e) => setSelectedMemberId(e.target.value)}
          className="w-full min-h-[42px] rounded-[8px] bg-light-surface-container-low border border-light-outline px-3.5 py-2 font-body text-[14px] text-light-on-surface focus:bg-light-surface-bright focus:border-light-primary focus:outline-none transition-colors"
        >
          {TEAM_MEMBERS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} — {m.role}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="ded-author"
          className="font-body text-[12px] font-semibold text-light-on-surface"
        >
          From (optional)
        </label>
        <input
          id="ded-author"
          type="text"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder="Your name or leave blank"
          className="w-full min-h-[42px] rounded-[8px] bg-light-surface-container-low border border-light-outline px-3.5 py-2 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-bright focus:border-light-primary focus:outline-none transition-colors"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="ded-message"
          className="font-body text-[12px] font-semibold text-light-on-surface"
        >
          Write your dedication
        </label>
        <textarea
          id="ded-message"
          rows={4}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (error) setError('');
          }}
          placeholder="Share gratitude or encouragement to pin on their board..."
          className="w-full rounded-[8px] bg-light-surface-container-low border border-light-outline p-3.5 font-body text-[14px] leading-[20px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-bright focus:border-light-primary focus:outline-none transition-colors"
        />
      </div>

      {error && (
        <p className="font-body text-[12px] font-medium text-light-error">
          {error}
        </p>
      )}

      {justPinnedFor && (
        <div className="inline-flex items-center gap-1.5 font-body text-[12px] font-semibold text-success">
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          Note pinned to {justPinnedFor}’s cork board
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full min-h-[44px] rounded-[8px] bg-light-primary text-light-on-primary px-6 py-2.5 font-body text-[14px] font-semibold transition-colors duration-120 ease-out hover:bg-light-primary-container active:bg-fp-blue-700 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
      >
        {isSubmitting ? 'Pinning...' : 'Share'}
      </button>
    </form>
  );

  const openMemberNotes = openBoardMember
    ? notesByMember.get(openBoardMember.id) ?? []
    : [];

  return (
    <>
      <PageWithSideSheet
        sectionKicker="02 · Dedication Board"
        pageHeader="Thank your mates!"
        pageDescription="2026 was a year of change, and our team grew along with it. Share your gratitude or give words of encouragement to your team to close the year."
        featuredContent={featuredContent}
        sideSheetForm={sideSheetForm}
        onBack={onBack}
      />

      {/* Cork Board Modal */}
      {openBoardMember && (
        <div
          className="fixed inset-0 bg-light-on-surface/40 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpenBoardMember(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="corkboard-modal-title"
            className="w-full max-w-[780px] max-h-[90vh] overflow-y-auto rounded-t-[24px] sm:rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-4 shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-full bg-fp-blue-50 border border-fp-blue-100 flex items-center justify-center text-[22px] shrink-0"
                  aria-hidden="true"
                >
                  {openBoardMember.emoji}
                </div>
                <div className="flex flex-col min-w-0">
                  <h2
                    id="corkboard-modal-title"
                    className="font-headline text-[20px] leading-[26px] font-normal text-light-on-surface truncate"
                  >
                    {openBoardMember.name}’s Cork Board
                  </h2>
                  <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                    {openBoardMember.role} ·{' '}
                    <span className="text-light-tertiary font-semibold">
                      {openMemberNotes.length}{' '}
                      {openMemberNotes.length === 1 ? 'pinned note' : 'pinned notes'}
                    </span>
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpenBoardMember(null)}
                aria-label="Close cork board"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-mine-shaft-50 text-light-on-surface hover:bg-mine-shaft-80 transition-colors shrink-0"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>

            {/* Cork Board Surface */}
            <div className="corkboard-surface rounded-[16px] border-[6px] border-[#997D5B] p-4 sm:p-6 min-h-[280px] shadow-inner">
              {openMemberNotes.length === 0 ? (
                <div className="h-56 flex items-center justify-center text-center">
                  <div className="rounded-[12px] bg-[#FFFFFF] border border-[#CCCCCC] px-5 py-4 shadow-sm max-w-xs">
                    <p className="font-body text-[14px] text-light-on-surface">
                      No notes pinned yet. Be the first to thank {openBoardMember.name}!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {openMemberNotes.map((note) => (
                    <article
                      key={note.id}
                      style={{ transform: `rotate(${note.tiltDeg}deg)` }}
                      className={`relative rounded-[8px] border p-4 pt-6 shadow-md flex flex-col justify-between gap-3 ${PAPER_BG[note.paperTone]}`}
                    >
                      {/* Push Pin */}
                      <span
                        aria-hidden="true"
                        className="absolute top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-shiraz-500 border-2 border-white shadow-sm"
                      />
                      <p className="font-body text-[14px] leading-[21px] text-light-on-surface text-pretty">
                        “{note.message}”
                      </p>
                      <span className="font-body text-[12px] font-semibold text-light-on-surface-variant self-end">
                        — {note.authorName}
                      </span>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Pin Form inside Cork Board */}
            <form
              onSubmit={handleModalPinSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1"
            >
              <input
                type="text"
                value={modalMessage}
                onChange={(e) => {
                  setModalMessage(e.target.value);
                  if (modalError) setModalError('');
                }}
                placeholder={`Pin a note for ${openBoardMember.name}...`}
                aria-label={`Pin a note for ${openBoardMember.name}`}
                className="flex-1 min-h-[42px] rounded-[8px] bg-light-surface-container-low border border-light-outline px-4 py-2 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-bright focus:border-light-primary focus:outline-none transition-colors"
              />
              <button
                type="submit"
                className="min-h-[42px] rounded-[8px] bg-light-primary text-light-on-primary px-5 py-2 font-body text-[14px] font-semibold hover:bg-light-primary-container active:bg-fp-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                Pin Note
              </button>
            </form>
            {modalError && (
              <p className="font-body text-[12px] font-medium text-light-error -mt-2">
                {modalError}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

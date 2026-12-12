import { FormEvent, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { EXTRA_JOURNAL_PROMPTS } from '../data/stillnessContent';
import { ReflectionPeriod } from '../types/stillness';

interface ReflectionComposerModalProps {
  isOpen: boolean;
  period: ReflectionPeriod;
  initialPrompt: string;
  allowPromptSwitch?: boolean;
  onClose: () => void;
  onSave: (payload: {
    period: ReflectionPeriod;
    promptTitle: string;
    content: string;
  }) => void;
}

export function ReflectionComposerModal({
  isOpen,
  period,
  initialPrompt,
  allowPromptSwitch = false,
  onClose,
  onSave,
}: ReflectionComposerModalProps) {
  const [promptTitle, setPromptTitle] = useState(initialPrompt);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPromptTitle(initialPrompt);
      setContent('');
      setError('');
      const timer = setTimeout(() => {
        textareaRef.current?.focus();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [isOpen, initialPrompt]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      setError('Write at least a short sentence before saving.');
      textareaRef.current?.focus();
      return;
    }
    onSave({
      period,
      promptTitle,
      content: trimmed,
    });
    onClose();
  };

  const handleCyclePrompt = () => {
    const idx = EXTRA_JOURNAL_PROMPTS.indexOf(promptTitle);
    const next = EXTRA_JOURNAL_PROMPTS[(idx + 1) % EXTRA_JOURNAL_PROMPTS.length];
    setPromptTitle(next);
  };

  return (
    <div
      className="fixed inset-0 bg-light-on-surface/40 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="composer-prompt"
        className="w-full max-w-[440px] rounded-t-[24px] sm:rounded-[24px] bg-light-surface-container-lowest border-t sm:border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-4 shadow-xl"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
              New Entry
            </span>
            {allowPromptSwitch && (
              <button
                type="button"
                onClick={handleCyclePrompt}
                className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface underline underline-offset-2 hover:text-light-secondary transition-colors"
              >
                Switch prompt
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reflection"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="composer-prompt"
          className="font-headline text-[20px] leading-[26px] tracking-[-0.1px] font-bold text-light-on-surface text-balance"
        >
          {promptTitle}
        </h2>

        <div className="flex flex-col gap-1.5">
          <textarea
            ref={textareaRef}
            rows={5}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (error) setError('');
            }}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Write freely. Everything stays private..."
            className="w-full rounded-[16px] bg-light-surface-container-low border border-light-outline-variant p-3.5 font-body text-[14px] leading-[22px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
          />
          {error && (
            <p className="font-body text-[12px] leading-[16px] font-medium text-light-error">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="font-mono text-[12px] leading-[16px] text-light-on-surface-variant tabular-nums">
            {content.trim().split(/\s+/).filter(Boolean).length} words
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center min-h-[44px] rounded-full px-4 py-2.5 font-body text-[14px] leading-[20px] font-semibold text-light-on-surface-variant hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center min-h-[44px] rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-body text-[14px] leading-[20px] font-semibold transition-all duration-150 ease-out hover:bg-light-primary-container active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              Save Entry
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

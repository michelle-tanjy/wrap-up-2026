import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { EXTRA_JOURNAL_PROMPTS } from '../data/stillnessContent';
import { ReflectionEntry, ReflectionPeriod } from '../types/stillness';

interface JournalViewProps {
  entries: ReflectionEntry[];
  onOpenComposer: (options: {
    period: ReflectionPeriod;
    promptTitle: string;
    allowPromptSwitch?: boolean;
  }) => void;
  onUpdateEntry: (id: string, content: string) => void;
  onDeleteEntry: (id: string) => void;
}

type FilterOption = 'all' | 'morning' | 'evening' | 'guided';

function formatEntryDate(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function getPeriodLabel(entry: ReflectionEntry): string {
  if (entry.period === 'morning') return 'Morning Intention';
  if (entry.period === 'evening') return 'Evening Reflection';
  if (entry.period === 'guided') {
    return entry.guidedDay ? `Guided · Day ${entry.guidedDay}` : 'Guided Journal';
  }
  return 'Free Reflection';
}

export function JournalView({
  entries,
  onOpenComposer,
  onUpdateEntry,
  onDeleteEntry,
}: JournalViewProps) {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== 'all' && entry.period !== filter) return false;
      if (!q) return true;
      return (
        entry.content.toLowerCase().includes(q) ||
        entry.promptTitle.toLowerCase().includes(q) ||
        (entry.mood && entry.mood.toLowerCase().includes(q))
      );
    });
  }, [entries, filter, searchQuery]);

  const startEditing = (entry: ReflectionEntry) => {
    setEditingId(entry.id);
    setEditDraft(entry.content);
    setConfirmDeleteId(null);
  };

  const saveEdit = (id: string) => {
    if (editDraft.trim()) {
      onUpdateEntry(id, editDraft);
    }
    setEditingId(null);
    setEditDraft('');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section className="flex flex-wrap items-end justify-between gap-4 pt-1">
        <div className="flex flex-col gap-1">
          <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-light-on-surface-variant tabular-nums">
            {entries.length} {entries.length === 1 ? 'reflection' : 'reflections'}
          </span>
          <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-bold lg:text-[32px] lg:leading-[40px] text-light-on-surface text-balance">
            Your private journal
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            onOpenComposer({
              period: 'free',
              promptTitle: EXTRA_JOURNAL_PROMPTS[0],
              allowPromptSwitch: true,
            })
          }
          className="inline-flex items-center gap-2 min-h-[44px] rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-body text-[14px] leading-[20px] font-semibold transition-all duration-150 ease-out hover:bg-light-primary-container active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New Entry
        </button>
      </section>

      {/* Filter & Search Bar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter journal entries"
          className="inline-flex self-start items-center rounded-full bg-light-surface-container p-1 gap-1"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'morning', label: 'Morning' },
              { id: 'evening', label: 'Evening' },
              { id: 'guided', label: 'Guided' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] rounded-full px-3.5 py-1.5 font-body text-[12px] leading-[16px] font-semibold transition-colors duration-150 ease-out whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-light-surface-container-lowest text-light-on-surface'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entries..."
            aria-label="Search journal entries"
            className="w-full min-h-[40px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-4 py-2 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
          />
        </div>
      </section>

      {/* Entries List */}
      {filteredEntries.length === 0 ? (
        <section className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-8 flex flex-col items-center text-center gap-3">
          <h2 className="font-headline text-[20px] leading-[26px] font-bold text-light-on-surface">
            No matching reflections
          </h2>
          <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant max-w-sm">
            {searchQuery || filter !== 'all'
              ? 'Try clearing your filter or search terms to see your saved entries.'
              : 'Capture a quiet thought or morning intention to start your journal.'}
          </p>
          {(searchQuery || filter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="mt-1 min-h-[40px] rounded-full bg-light-surface-container text-light-on-surface px-4 py-2 font-body text-[13px] font-semibold hover:bg-light-surface-container-high transition-colors"
            >
              Show all entries
            </button>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredEntries.map((entry) => {
            const isEditing = editingId === entry.id;
            const isConfirmingDelete = confirmDeleteId === entry.id;

            return (
              <article
                key={entry.id}
                className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 font-body text-[12px] leading-[16px] text-light-on-surface-variant">
                      <span className="font-semibold text-light-on-surface">
                        {getPeriodLabel(entry)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatEntryDate(entry.createdAt)}
                      </span>
                      {entry.mood && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{entry.mood}</span>
                        </>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditing(entry)}
                          aria-label="Edit entry"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        {!isConfirmingDelete ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(entry.id)}
                            aria-label="Delete entry"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-error transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteEntry(entry.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded-full bg-light-error text-light-on-error text-[11px] font-semibold"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface text-[11px] font-semibold"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <h2 className="font-headline text-[16px] leading-[22px] font-bold text-light-on-surface text-balance">
                    {entry.promptTitle}
                  </h2>

                  {isEditing ? (
                    <div className="flex flex-col gap-2.5 pt-1">
                      <textarea
                        rows={4}
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant p-3 font-body text-[14px] leading-[20px] text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-[36px] rounded-full px-3.5 py-1.5 font-body text-[12px] font-semibold text-light-on-surface-variant hover:bg-light-surface-container"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEdit(entry.id)}
                          className="min-h-[36px] rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-body text-[12px] font-semibold hover:bg-light-primary-container"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty whitespace-pre-wrap">
                      {entry.content}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

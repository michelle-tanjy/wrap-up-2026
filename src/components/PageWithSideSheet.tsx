import { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface PageWithSideSheetProps {
  sectionKicker: string;
  pageHeader: string;
  pageDescription: string;
  featuredContent: ReactNode;
  sideSheetForm: ReactNode;
  onBack: () => void;
}

export function PageWithSideSheet({
  sectionKicker,
  pageHeader,
  pageDescription,
  featuredContent,
  sideSheetForm,
  onBack,
}: PageWithSideSheetProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* Top Back Navigation Strip */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[40px] rounded-full bg-tama-shell-card border-2 border-tama-ink px-4 py-1.5 font-body text-[12px] font-bold text-tama-ink shadow-[2px_2px_0px_#2A2F45] hover:bg-tama-sky-soft active:translate-y-[1px] active:shadow-[1px_1px_0px_#2A2F45] transition-all duration-120 ease-out whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tama-berry"
        >
          <ArrowLeft className="w-4 h-4 text-tama-berry" aria-hidden="true" />
          Back to Home
        </button>

        <span className="font-headline text-[11px] leading-[16px] tracking-wide uppercase text-tama-sky">
          {sectionKicker}
        </span>
      </div>

      {/* Main Feature Space + Side Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Feature Space */}
        <section
          aria-label={`${pageHeader} featured space`}
          className="lg:col-span-7 xl:col-span-8 rounded-[24px] bg-tama-shell-card border-2 border-tama-ink p-5 sm:p-6 shadow-[4px_4px_0px_#2A2F45]"
        >
          {featuredContent}
        </section>

        {/* Side Sheet */}
        <aside
          aria-label={`${pageHeader} submission sheet`}
          className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 rounded-[24px] bg-tama-shell-card border-2 border-tama-ink p-5 sm:p-6 flex flex-col gap-5 shadow-[4px_4px_0px_#2A2F45]"
        >
          <header className="flex flex-col gap-2 pb-4 border-b-2 border-dashed border-tama-ink/20">
            <h1 className="font-headline text-[20px] leading-[26px] tracking-tight font-normal text-tama-ink text-balance">
              {pageHeader}
            </h1>
            <p className="font-body text-[14px] leading-[21px] text-tama-ink-muted text-pretty">
              {pageDescription}
            </p>
          </header>

          {sideSheetForm}
        </aside>
      </div>
    </div>
  );
}

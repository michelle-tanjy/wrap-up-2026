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
          className="inline-flex items-center gap-2 min-h-[40px] rounded-full bg-light-surface-container-lowest border border-light-outline px-4 py-1.5 font-body text-[12px] font-semibold text-light-on-surface hover:bg-fp-blue-40 hover:border-fp-blue-100 transition-colors duration-120 ease-out whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
        >
          <ArrowLeft className="w-4 h-4 text-light-primary" aria-hidden="true" />
          Back to Home
        </button>

        <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-light-primary">
          {sectionKicker}
        </span>
      </div>

      {/* Main Feature Space + Side Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Feature Space */}
        <section
          aria-label={`${pageHeader} featured space`}
          className="lg:col-span-7 xl:col-span-8 rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-6 shadow-[0_1px_2px_rgba(51,51,51,0.04)]"
        >
          {featuredContent}
        </section>

        {/* Side Sheet */}
        <aside
          aria-label={`${pageHeader} submission sheet`}
          className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(51,51,51,0.04)]"
        >
          <header className="flex flex-col gap-2 pb-4 border-b border-light-outline-variant">
            <h1 className="font-headline text-[22px] leading-[28px] tracking-[-0.1px] font-normal text-light-on-surface text-balance">
              {pageHeader}
            </h1>
            <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
              {pageDescription}
            </p>
          </header>

          {sideSheetForm}
        </aside>
      </div>
    </div>
  );
}

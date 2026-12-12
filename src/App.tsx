/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Heart, Home, Smile, Sparkles } from 'lucide-react';
import { DedicationBoardPage } from './components/DedicationBoardPage';
import { HomeView } from './components/HomeView';
import { Hope2027Page } from './components/Hope2027Page';
import { IceBreakerPage } from './components/IceBreakerPage';
import { useBondingEvent } from './hooks/useBondingEvent';
import { AppPage } from './types/bonding';

const NAV_ITEMS: { id: AppPage; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'ice-breaker', label: 'Ice Breaker', icon: Smile },
  { id: 'dedication', label: 'Dedications', icon: Heart },
  { id: 'hope-2027', label: 'Our 2027', icon: Sparkles },
];

export default function App() {
  const {
    state,
    attendeeName,
    setAttendeeName,
    submitIceBreaker,
    submitDedication,
    submitHopeWord,
  } = useBondingEvent();

  const [currentPage, setCurrentPage] = useState<AppPage>('home');

  return (
    <div className="min-h-screen text-tama-ink flex flex-col">
      {/* Top App Header */}
      <header className="sticky top-0 z-30 bg-tama-shell-card border-b-2 border-tama-ink">
        <div className="w-full max-w-6xl mx-auto px-4 lg:px-8 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setCurrentPage('home')}
            className="inline-flex items-center whitespace-nowrap shrink-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tama-berry rounded-sm"
          >
            <span className="font-headline text-[18px] leading-[24px] tracking-tight font-normal text-tama-ink hover:text-tama-berry transition-colors">
              AI CoE 2026
            </span>
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setCurrentPage(item.id)}
                  className={`font-body text-[14px] leading-[20px] py-1 border-b-[3px] transition-colors duration-120 ease-out whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tama-berry ${
                    isActive
                      ? 'border-tama-berry text-tama-berry font-bold'
                      : 'border-transparent text-tama-ink-muted hover:text-tama-ink font-semibold'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-6xl mx-auto px-4 lg:px-8 pt-5 pb-24 lg:py-8 flex-1">
        {currentPage === 'home' && (
          <HomeView
            state={state}
            attendeeName={attendeeName}
            onUpdateAttendeeName={setAttendeeName}
            onNavigate={setCurrentPage}
          />
        )}

        {currentPage === 'ice-breaker' && (
          <IceBreakerPage
            items={state.iceBreakers}
            defaultName={attendeeName}
            onShare={submitIceBreaker}
            onBack={() => setCurrentPage('home')}
          />
        )}

        {currentPage === 'dedication' && (
          <DedicationBoardPage
            dedications={state.dedications}
            defaultName={attendeeName}
            onShare={submitDedication}
            onBack={() => setCurrentPage('home')}
          />
        )}

        {currentPage === 'hope-2027' && (
          <Hope2027Page
            words={state.hopeWords}
            defaultName={attendeeName}
            onShare={submitHopeWord}
            onBack={() => setCurrentPage('home')}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile primary navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 bg-tama-shell-card border-t-2 border-tama-ink px-2 py-2 z-30"
      >
        <ul className="max-w-[430px] mx-auto grid grid-cols-4 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setCurrentPage(item.id)}
                  className={`w-full min-h-[44px] flex flex-col items-center justify-center gap-1 py-1 transition-colors duration-120 ease-out ${
                    isActive
                      ? 'text-tama-berry font-bold'
                      : 'text-tama-ink-muted hover:text-tama-ink font-semibold'
                  }`}
                >
                  <Icon
                    className="w-[18px] h-[18px]"
                    strokeWidth={isActive ? 2.4 : 1.9}
                    aria-hidden="true"
                  />
                  <span className="font-body text-[11px] leading-[15px]">
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

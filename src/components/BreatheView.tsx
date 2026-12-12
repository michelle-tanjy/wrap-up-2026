import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { BREATHING_PRESETS } from '../data/stillnessContent';

interface BreatheViewProps {
  onLogSession: (technique: string, durationMinutes: number) => void;
}

const DURATION_OPTIONS = [1, 3, 5] as const;

function playSoftBell() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(396, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
    setTimeout(() => {
      void ctx.close();
    }, 800);
  } catch {
    // Ignore audio context restriction errors
  }
}

export function BreatheView({ onLogSession }: BreatheViewProps) {
  const [presetId, setPresetId] = useState(BREATHING_PRESETS[0].id);
  const [durationMinutes, setDurationMinutes] = useState<number>(3);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [completedBanner, setCompletedBanner] = useState<string | null>(null);

  const preset = useMemo(
    () => BREATHING_PRESETS.find((p) => p.id === presetId) ?? BREATHING_PRESETS[0],
    [presetId]
  );

  const totalDurationMs = durationMinutes * 60 * 1000;
  const cycleSeconds = useMemo(
    () => preset.phases.reduce((acc, p) => acc + p.seconds, 0),
    [preset]
  );

  const lastTickRef = useRef<number | null>(null);
  const prevPhaseIdxRef = useRef<number>(-1);
  const hasLoggedCurrentRunRef = useRef(false);

  const resetSession = useCallback(() => {
    setIsRunning(false);
    setElapsedMs(0);
    lastTickRef.current = null;
    prevPhaseIdxRef.current = -1;
    hasLoggedCurrentRunRef.current = false;
  }, []);

  const handleSelectPreset = (id: string) => {
    setPresetId(id);
    setCompletedBanner(null);
    resetSession();
  };

  const handleSelectDuration = (mins: number) => {
    setDurationMinutes(mins);
    setCompletedBanner(null);
    resetSession();
  };

  useEffect(() => {
    if (!isRunning) {
      lastTickRef.current = null;
      return;
    }

    let rafId = 0;
    const step = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      setElapsedMs((prev) => {
        const next = prev + delta;
        if (next >= totalDurationMs) {
          setIsRunning(false);
          if (!hasLoggedCurrentRunRef.current) {
            hasLoggedCurrentRunRef.current = true;
            onLogSession(preset.name, durationMinutes);
            setCompletedBanner(`Completed ${durationMinutes} min of ${preset.name}`);
          }
          return totalDurationMs;
        }
        return next;
      });

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning, totalDurationMs, durationMinutes, preset.name, onLogSession]);

  // Compute current phase & scale
  const { phaseLabel, phaseCountdown, scale } = useMemo(() => {
    if (elapsedMs >= totalDurationMs) {
      return { phaseLabel: 'Complete', phaseCountdown: 0, scale: 0.78 };
    }
    const elapsedSec = elapsedMs / 1000;
    const posInCycle = elapsedSec % cycleSeconds;

    let acc = 0;
    for (let i = 0; i < preset.phases.length; i++) {
      const phase = preset.phases[i];
      if (posInCycle < acc + phase.seconds) {
        const intoPhase = posInCycle - acc;
        const progress = intoPhase / phase.seconds;
        const remaining = Math.ceil(phase.seconds - intoPhase);

        if (isRunning && prevPhaseIdxRef.current !== i) {
          prevPhaseIdxRef.current = i;
          if (soundEnabled) {
            playSoftBell();
          }
        }

        let targetScale = 0.78;
        if (phase.label === 'Inhale') {
          targetScale = 0.72 + 0.34 * progress;
        } else if (phase.label === 'Exhale') {
          targetScale = 1.06 - 0.34 * progress;
        } else if (i === 1) {
          // Hold after inhale
          targetScale = 1.06;
        } else {
          // Hold after exhale
          targetScale = 0.72;
        }

        return {
          phaseLabel: isRunning || elapsedMs > 0 ? phase.label : 'Ready',
          phaseCountdown: isRunning || elapsedMs > 0 ? remaining : phase.seconds,
          scale: isRunning || elapsedMs > 0 ? targetScale : 0.78,
        };
      }
      acc += phase.seconds;
    }

    return { phaseLabel: 'Ready', phaseCountdown: preset.phases[0].seconds, scale: 0.78 };
  }, [elapsedMs, totalDurationMs, cycleSeconds, preset.phases, isRunning, soundEnabled]);

  const remainingTotalSec = Math.max(0, Math.ceil((totalDurationMs - elapsedMs) / 1000));
  const minsLeft = String(Math.floor(remainingTotalSec / 60)).padStart(2, '0');
  const secsLeft = String(remainingTotalSec % 60).padStart(2, '0');

  const handleTogglePlay = () => {
    setCompletedBanner(null);
    if (elapsedMs >= totalDurationMs) {
      resetSession();
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => !prev);
  };

  const handleFinishEarly = () => {
    const minsCompleted = Math.max(1, Math.round(elapsedMs / 60000));
    onLogSession(preset.name, minsCompleted);
    setCompletedBanner(`Logged ${minsCompleted} min of ${preset.name}`);
    resetSession();
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-1 pt-1">
        <span className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
          Guided Breathwork
        </span>
        <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-bold lg:text-[32px] lg:leading-[40px] text-light-on-surface text-balance">
          Quiet your nervous system
        </h1>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Breathing Vessel */}
        <section className="lg:col-span-7 rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 flex flex-col items-center gap-6">
          {/* Top Bar inside vessel */}
          <div className="w-full flex items-center justify-between gap-3">
            <span className="font-mono text-[13px] font-medium text-light-on-surface-variant tabular-nums">
              {minsLeft}:{secsLeft} remaining
            </span>
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-label={soundEnabled ? 'Mute phase chime' : 'Enable phase chime'}
              className="inline-flex items-center gap-1.5 min-h-[36px] rounded-full bg-light-surface-container px-3 py-1.5 font-body text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-high transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{soundEnabled ? 'Chime on' : 'Chime off'}</span>
            </button>
          </div>

          {/* Animated Geometric Breathing Circle */}
          <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center my-2">
            {/* Outer Reference Halo */}
            <div
              className="absolute inset-0 rounded-full border border-light-outline-variant/60 bg-light-surface-container-low"
              aria-hidden="true"
            />
            {/* Expanding Breath Circle (compositor transform only) */}
            <div
              style={{ transform: `scale(${scale})` }}
              className="w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-light-primary text-light-on-primary flex flex-col items-center justify-center gap-1 will-change-transform shadow-sm"
            >
              <span className="font-headline text-[22px] leading-[28px] font-bold tracking-tight">
                {phaseLabel}
              </span>
              {phaseCountdown > 0 && (
                <span className="font-mono text-[16px] leading-[20px] font-medium opacity-80 tabular-nums">
                  {phaseCountdown}s
                </span>
              )}
            </div>
          </div>

          {/* Primary Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-2 min-h-[44px] rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-body text-[14px] font-semibold transition-all duration-150 ease-out hover:bg-light-primary-container active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  {elapsedMs > 0 && elapsedMs < totalDurationMs ? 'Resume' : 'Begin Session'}
                </>
              )}
            </button>

            {elapsedMs > 0 && (
              <button
                type="button"
                onClick={resetSession}
                aria-label="Reset session"
                className="inline-flex items-center gap-1.5 min-h-[44px] rounded-full bg-light-surface-container text-light-on-surface px-4 py-2.5 font-body text-[14px] font-semibold hover:bg-light-surface-container-high transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset
              </button>
            )}

            {elapsedMs >= 15000 && elapsedMs < totalDurationMs && (
              <button
                type="button"
                onClick={handleFinishEarly}
                className="inline-flex items-center gap-1.5 min-h-[44px] rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-4 py-2.5 font-body text-[14px] font-semibold hover:bg-light-surface-container transition-colors"
              >
                Finish &amp; Log
              </button>
            )}
          </div>

          {completedBanner && (
            <div
              role="status"
              className="w-full rounded-[16px] bg-light-surface-container border border-light-outline-variant px-4 py-3 flex items-center justify-center gap-2 text-[13px] font-semibold text-success"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{completedBanner}</span>
            </div>
          )}
        </section>

        {/* Configuration Column */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          {/* Technique Selection */}
          <div className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3">
            <h2 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface">
              Cadence
            </h2>
            <div className="flex flex-col gap-2">
              {BREATHING_PRESETS.map((item) => {
                const active = item.id === presetId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectPreset(item.id)}
                    className={`w-full text-left rounded-[16px] border p-3.5 transition-colors duration-150 ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-[14px] font-semibold">
                        {item.name}
                      </span>
                      <span
                        className={`font-mono text-[12px] tabular-nums ${
                          active ? 'text-light-on-primary/80' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {item.phases.map((p) => p.seconds).join('·')}s
                      </span>
                    </div>
                    <p
                      className={`mt-1 font-body text-[12px] leading-[18px] ${
                        active ? 'text-light-on-primary/80' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Duration Selection */}
          <div className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3">
            <h2 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface">
              Session length
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {DURATION_OPTIONS.map((mins) => {
                const active = durationMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectDuration(mins)}
                    className={`min-h-[44px] rounded-full border font-mono text-[13px] font-medium tabular-nums transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    {mins} min
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

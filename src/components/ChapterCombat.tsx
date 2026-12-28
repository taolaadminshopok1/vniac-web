import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CombatDeck3D } from '../three/CombatDeck3D';
import { DotMatrixText } from './DotMatrixText';
import { useSectionVisible } from './useSectionVisible';
import {
  WebGLErrorBoundary,
  WebGLFallback,
  isWebGLAvailable,
} from './WebGLFallback';
import { COMBAT_STEPS, RELEASES_URL } from '../data/vniacData';
import type { SpecsTab } from './SpecsModal';

interface ChapterCombatProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

export const ChapterCombat: React.FC<ChapterCombatProps> = ({ onOpenSpecs }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useSectionVisible(sectionRef);
  const lockUntilRef = useRef(0);
  const [activeStep, setActiveStep] = useState(0);
  const [recordToast, setRecordToast] = useState(false);
  const webglOk = useMemo(() => isWebGLAvailable(), []);

  useEffect(() => {
    const onScroll = () => {
      if (Date.now() < lockUntilRef.current) return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxScroll = el.offsetHeight - window.innerHeight;
      if (maxScroll <= 0) return;
      const raw = -rect.top / maxScroll;
      if (raw >= -0.05 && raw <= 1.05) {
        const clamped = Math.max(0, Math.min(0.9999, raw));
        setActiveStep(Math.floor(clamped * COMBAT_STEPS.length));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSelectStep = (idx: number) => {
    setActiveStep(idx);
    const el = sectionRef.current;
    if (!el) return;
    const maxScroll = el.offsetHeight - window.innerHeight;
    if (maxScroll <= 0) return;
    const targetTop =
      el.offsetTop + ((idx + 0.35) / COMBAT_STEPS.length) * maxScroll;
    lockUntilRef.current = Date.now() + 750;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const handleRecordPulse = () => {
    setRecordToast(true);
    setTimeout(() => setRecordToast(false), 2100);
  };

  const current = COMBAT_STEPS[activeStep] ?? COMBAT_STEPS[0];

  return (
    <section
      id="combat"
      ref={sectionRef}
      className="relative w-full h-[320vh] border-t border-white/10"
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 50% 42%, #1D202C 0%, #11131A 55%, #07070A 100%)',
      }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between">
        <div className="absolute inset-0 studio-grain z-[1]" />

        {/* Giant condensed backdrop wordmark */}
        <div
          className="absolute inset-x-0 top-[28%] md:top-1/2 -translate-y-[58%] flex items-center justify-center overflow-hidden z-[2]"
          aria-hidden="true"
        >
          <span className="backdrop-wordmark text-[#F5F0E6] opacity-[0.9] text-[24vw] sm:text-[22vw] lg:text-[20vw]">
            COMBAT
          </span>
        </div>

        {/* Diagonal gobo shadow */}
        <div className="absolute inset-0 gobo-shadow mix-blend-multiply opacity-85 z-[3]" />

        {/* Interactive 3D Tactical Combat Deck */}
        <div className="absolute inset-0 z-[5]">
          {webglOk ? (
            <WebGLErrorBoundary
              fallback={
                <WebGLFallback
                  variant="combat"
                  label="VNIAC // COMBAT DECK"
                  readout={current.switchLabel}
                />
              }
            >
              <CombatDeck3D
                active={isVisible}
                activeStep={activeStep}
                onSelectStep={handleSelectStep}
                onRecordPulse={handleRecordPulse}
              />
            </WebGLErrorBoundary>
          ) : (
            <WebGLFallback
              variant="combat"
              label="VNIAC // COMBAT DECK"
              readout={current.switchLabel}
            />
          )}
        </div>

        <div
          className="absolute inset-0 pointer-events-none z-[6]"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,7,10,0.48) 0%, rgba(7,7,10,0.02) 26%, rgba(7,7,10,0.12) 52%, rgba(7,7,10,0.88) 72%, rgba(7,7,10,0.96) 100%)',
          }}
        />

        {/* Top compact chapter marker & /RECORD toast */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-20 flex items-center justify-between gap-4 pointer-events-none">
          <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#F5F0E6]/65">
            02 / REDSTONE TACTICAL DECK
          </div>
          <AnimatePresence>
            {recordToast && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="font-mono text-[11px] px-3 py-1.5 rounded-full bg-[#DC2626] text-[#F5F0E6] shadow-lg"
              >
                /vniac record — Capturing 64-tick sample
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom HUD: Step narrative + 5 horizontal dashes + bottom spec bar */}
        <div className="relative z-20 isolate max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-6 sm:pb-8 space-y-4">
          {/* Active Step Card */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="max-w-xl"
              >
                <div className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#DC2626]">
                  <span>{current.badge}</span>
                  <span className="text-[#F5F0E6]/35">/</span>
                  <span className="text-[#F5F0E6]">{current.code}</span>
                </div>
                <h2 className="mt-1.5 text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] text-[#F5F0E6]">
                  {current.title}
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-[#F5F0E6]/76 leading-relaxed">
                  {current.summary}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Telemetry chips & 5 clickable dashes */}
            <div className="flex flex-col items-start lg:items-end gap-3">
              <div className="hidden sm:flex flex-wrap gap-2">
                {current.telemetry.map((tm) => (
                  <div
                    key={tm.label}
                    className="px-2.5 py-1 rounded border border-white/15 bg-black/55 backdrop-blur-sm font-mono text-[10px]"
                  >
                    <span className="text-[#F5F0E6]/45 mr-1.5">{tm.label}</span>
                    <span
                      className={
                        tm.tone === 'crimson'
                          ? 'text-[#F87171]'
                          : tm.tone === 'ok'
                            ? 'text-emerald-400'
                            : 'text-[#F5F0E6]'
                      }
                    >
                      {tm.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* 5 Interactive Horizontal Dashes (`— — — — —`) */}
              <div
                className="flex items-center gap-2"
                role="tablist"
                aria-label="Combat detection checks"
              >
                {COMBAT_STEPS.map((s, idx) => {
                  const isActive = idx === activeStep;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Chọn bước ${idx + 1}: ${s.code}`}
                      onClick={() => handleSelectStep(idx)}
                      className="group py-2 px-0.5 focus:outline-none"
                    >
                      <span
                        className={`block h-[3px] transition-all duration-300 rounded-full ${
                          isActive
                            ? 'w-12 bg-[#DC2626]'
                            : 'w-7 bg-[#F5F0E6]/30 group-hover:bg-[#F5F0E6]/70'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Bar matching hardware product sheet */}
          <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div>
                <div className="text-xs sm:text-sm font-semibold text-[#F5F0E6]">
                  Combat Detection Suite
                </div>
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F0E6]/50">
                  Bấm công tắc 3D hoặc cuộn để đổi check
                </div>
              </div>
              <DotMatrixText
                text="12 CHECKS"
                dotSize={3.2}
                gap={1.3}
                color="#F5F0E6"
                dimColor="rgba(245,240,230,0.08)"
              />
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onOpenSpecs('checks')}
                className="pill-ghost rounded-full px-4 py-2 text-xs font-medium"
              >
                Xem Chi Tiết
              </button>
              <a
                href={RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-cream rounded-full px-4 sm:px-5 py-2 text-xs font-semibold inline-flex items-center gap-1"
              >
                <span>Tải v2.2.0</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

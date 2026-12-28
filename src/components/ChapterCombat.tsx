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
import { playKeyThock, playToggleSnap } from '../utils/soundEngine';
import type { SpecsTab } from './SpecsModal';

interface ChapterCombatProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

const COMBAT_SUBTABS = [
  { label: 'Tổng Quan', step: 0 },
  { label: 'AimA–D', step: 0 },
  { label: 'CrystalAuraA', step: 1 },
  { label: 'MaceSwapA', step: 2 },
  { label: 'Reach & Click', step: 3 },
  { label: 'AutoClicker / Totem', step: 4 },
];

export const ChapterCombat: React.FC<ChapterCombatProps> = ({ onOpenSpecs }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useSectionVisible(sectionRef, '260px 0px', false);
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
    playToggleSnap();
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
    playKeyThock();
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

        <div
          className="absolute inset-x-0 top-[28%] md:top-1/2 -translate-y-[58%] flex items-center justify-center overflow-hidden z-[2]"
          aria-hidden="true"
        >
          <span className="backdrop-wordmark text-[#F5F0E6] opacity-[0.9] text-[24vw] sm:text-[22vw] lg:text-[20vw]">
            COMBAT
          </span>
        </div>

        <div className="absolute inset-0 gobo-shadow mix-blend-multiply opacity-85 z-[3]" />

        {/* Lazy-mounted 3D Tactical Combat Deck */}
        <div className="absolute inset-0 z-[5]">
          {webglOk && isVisible ? (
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

        {/* Bottom HUD + Sticky horizontal scrollable sub-tab bar */}
        <div className="relative z-20 isolate max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-4 sm:pb-6 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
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
                <h2 className="mt-1 text-xl sm:text-2xl lg:text-[26px] font-bold tracking-[-0.02em] text-[#F5F0E6]">
                  {current.title}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#F5F0E6]/76 leading-relaxed">
                  {current.summary}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-col items-start lg:items-end gap-2">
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
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playKeyThock();
                    onOpenSpecs('checks');
                  }}
                  className="pill-ghost rounded-full px-3.5 py-1.5 text-[11px] font-medium"
                >
                  Xem Chi Tiết
                </button>
                <a
                  href={RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playKeyThock()}
                  className="pill-cream rounded-full px-4 py-1.5 text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  <span>Tải v2.2.0</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <div className="hidden sm:block ml-2">
                  <DotMatrixText
                    text="12 CHECKS"
                    dotSize={2.8}
                    gap={1.1}
                    color="#F5F0E6"
                    dimColor="rgba(245,240,230,0.08)"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Horizontal scrollable bottom sub-tab bar with crisp top active progress line */}
          <div
            className="border-t border-white/15 flex items-center gap-1 sm:gap-2 overflow-x-auto pb-1 no-scrollbar"
            role="tablist"
            aria-label="Combat detection sub-tabs"
          >
            {COMBAT_SUBTABS.map((tab, i) => {
              const isSelected =
                (i === 0 && activeStep === 0 && false) ||
                (i > 0 && activeStep === tab.step);
              const showLine =
                isSelected || (i === 1 && activeStep === 0);
              return (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  aria-selected={showLine}
                  onClick={() => handleSelectStep(tab.step)}
                  className={`relative shrink-0 pt-3 pb-2 px-3 sm:px-4 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                    showLine
                      ? 'text-[#F5F0E6] font-semibold'
                      : 'text-[#F5F0E6]/48 hover:text-[#F5F0E6]/85'
                  }`}
                >
                  {showLine && (
                    <motion.span
                      layoutId="combat-subtab-line"
                      className="absolute top-0 inset-x-1 h-[2.5px] bg-[#DC2626]"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

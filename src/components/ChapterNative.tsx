import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { ExplodedNative3D } from '../three/ExplodedNative3D';
import { DotMatrixText } from './DotMatrixText';
import { useSectionVisible } from './useSectionVisible';
import {
  WebGLErrorBoundary,
  WebGLFallback,
  isWebGLAvailable,
} from './WebGLFallback';
import { NATIVE_STEPS, OS_TARGETS, RELEASES_URL } from '../data/vniacData';
import type { SpecsTab } from './SpecsModal';

interface ChapterNativeProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

export const ChapterNative: React.FC<ChapterNativeProps> = ({ onOpenSpecs }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useSectionVisible(sectionRef);
  const lockUntilRef = useRef(0);
  const [activeStep, setActiveStep] = useState(0);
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
        setActiveStep(Math.floor(clamped * NATIVE_STEPS.length));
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
      el.offsetTop + ((idx + 0.35) / NATIVE_STEPS.length) * maxScroll;
    lockUntilRef.current = Date.now() + 750;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const current = NATIVE_STEPS[activeStep] ?? NATIVE_STEPS[0];

  return (
    <section
      id="native"
      ref={sectionRef}
      className="relative w-full h-[320vh] border-t border-white/10"
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 52% 40%, #0A2558 0%, #0A1C40 46%, #030814 100%)',
      }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between">
        <div className="absolute inset-0 studio-grain z-[1]" />

        {/* Giant condensed backdrop wordmark */}
        <div
          className="absolute inset-x-0 top-[28%] md:top-1/2 -translate-y-[58%] flex items-center justify-center overflow-hidden z-[2]"
          aria-hidden="true"
        >
          <span className="backdrop-wordmark text-[#F5F0E6] opacity-[0.9] text-[25vw] sm:text-[23vw] lg:text-[21vw]">
            NATIVE
          </span>
        </div>

        {/* Diagonal gobo shadow */}
        <div className="absolute inset-0 gobo-shadow mix-blend-multiply opacity-90 z-[3]" />

        {/* 5-Layer Exploded Rust Core 3D Canvas */}
        <div className="absolute inset-0 z-[5]">
          {webglOk ? (
            <WebGLErrorBoundary
              fallback={
                <WebGLFallback
                  variant="native"
                  label="VNIAC // NATIVE CORE"
                  readout="80KB"
                />
              }
            >
              <ExplodedNative3D
                active={isVisible}
                activeStep={activeStep}
                onSelectStep={handleSelectStep}
              />
            </WebGLErrorBoundary>
          ) : (
            <WebGLFallback
              variant="native"
              label="VNIAC // NATIVE CORE"
              readout="80KB"
            />
          )}
        </div>

        <div
          className="absolute inset-0 pointer-events-none z-[6]"
          style={{
            background:
              'linear-gradient(180deg, rgba(3,8,20,0.46) 0%, rgba(3,8,20,0.02) 26%, rgba(3,8,20,0.12) 52%, rgba(3,8,20,0.88) 72%, rgba(3,8,20,0.96) 100%)',
          }}
        />

        {/* Top compact chapter marker */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-20 flex items-center justify-between pointer-events-none">
          <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#F5F0E6]/68">
            03 / 5-LAYER EXPLODED RUST/JNI CORE
          </div>
          <div className="hidden sm:block font-mono text-[10px] uppercase tracking-[0.18em] text-[#93C5FD]">
            {current.statLabel}: {current.stat}
          </div>
        </div>

        {/* Bottom HUD */}
        <div className="relative z-20 isolate max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-6 sm:pb-8 space-y-4">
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
                <div className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#60A5FA]">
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

            {/* 5 Interactive Dashes */}
            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label="Native core architecture steps"
            >
              {NATIVE_STEPS.map((s, idx) => {
                const isActive = idx === activeStep;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Chọn lớp kiến trúc ${idx + 1}: ${s.code}`}
                    onClick={() => handleSelectStep(idx)}
                    className="group py-2 px-0.5 focus:outline-none"
                  >
                    <span
                      className={`block h-[3px] transition-all duration-300 rounded-full ${
                        isActive
                          ? 'w-12 bg-[#60A5FA]'
                          : 'w-7 bg-[#F5F0E6]/30 group-hover:bg-[#F5F0E6]/70'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div>
                <div className="text-xs sm:text-sm font-semibold text-[#F5F0E6]">
                  VNIAC v2.2.0 Native
                </div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#93C5FD]/85">
                  {OS_TARGETS}
                </div>
              </div>
              <DotMatrixText
                text="80 KB"
                dotSize={3.6}
                gap={1.4}
                color="#F5F0E6"
                dimColor="rgba(245,240,230,0.08)"
              />
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onOpenSpecs('native')}
                className="pill-ghost rounded-full px-4 py-2 text-xs font-medium"
              >
                Xem Thông Số
              </button>
              <a
                href={RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-cream rounded-full px-4 sm:px-5 py-2 text-xs font-semibold inline-flex items-center gap-1"
              >
                <span>Tải Trên GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

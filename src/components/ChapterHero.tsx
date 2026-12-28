import React, { useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { SentinelBlock3D } from '../three/SentinelBlock3D';
import { DotMatrixText } from './DotMatrixText';
import { useSectionVisible } from './useSectionVisible';
import {
  WebGLErrorBoundary,
  WebGLFallback,
  isWebGLAvailable,
} from './WebGLFallback';
import { PLATFORM_LABEL, RELEASES_URL } from '../data/vniacData';

export const ChapterHero: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useSectionVisible(sectionRef);
  const webglOk = useMemo(() => isWebGLAvailable(), []);

  const scrollToEditions = () => {
    document.getElementById('editions')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="sentinel"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between"
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 62% 38%, #7F1212 0%, #3A0808 52%, #120303 100%)',
      }}
    >
      {/* Subtle studio grain & diagonal window-blind gobo shadow behind 3D */}
      <div className="absolute inset-0 studio-grain z-[1]" />

      {/* Giant condensed edge-to-edge backdrop header */}
      <div
        className="absolute inset-x-0 top-[29%] md:top-1/2 -translate-y-[56%] flex items-center justify-center overflow-hidden z-[2]"
        aria-hidden="true"
      >
        <span className="backdrop-wordmark text-[#F5F0E6] opacity-[0.93] text-[31vw] sm:text-[29vw] lg:text-[26vw]">
          VNIAC
        </span>
      </div>

      {/* Diagonal gobo light/shadow sweep across backdrop + lower stage */}
      <div className="absolute inset-0 gobo-shadow mix-blend-multiply opacity-90 z-[3]" />

      {/* Full-bleed interactive 3D Sentinel Block canvas */}
      <div className="absolute inset-0 z-[5]">
        {webglOk ? (
          <WebGLErrorBoundary
            fallback={
              <WebGLFallback
                variant="sentinel"
                label="VNIAC // SENTINEL-01"
                readout="0 GC"
              />
            }
          >
            <SentinelBlock3D active={isVisible} />
          </WebGLErrorBoundary>
        ) : (
          <WebGLFallback
            variant="sentinel"
            label="VNIAC // SENTINEL-01"
            readout="0 GC"
          />
        )}
      </div>

      {/* Bottom editorial vignette placed ABOVE 3D canvas edges for crisp mobile copy legibility */}
      <div
        className="absolute inset-0 pointer-events-none z-[6]"
        style={{
          background:
            'linear-gradient(180deg, rgba(18,3,3,0.34) 0%, rgba(18,3,3,0) 24%, rgba(10,3,3,0.06) 56%, rgba(10,3,3,0.72) 82%, rgba(10,3,3,0.92) 100%)',
        }}
      />

      {/* Top spacer for fixed navbar */}
      <div className="relative z-10 h-20 pointer-events-none" />

      {/* Foreground Hero Editorial Copy & Dot-Matrix Readout */}
      <div className="relative z-20 isolate max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-6 sm:pb-12 pt-[38vh] md:pt-0">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl"
          >
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#F5F0E6]/75 mb-3">
              {PLATFORM_LABEL}
            </div>
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-[-0.03em] leading-[1.05] text-[#F5F0E6]">
              Bảo Vệ PvP Ở Tầng Mã Máy.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#F5F0E6]/82 leading-relaxed max-w-lg">
              Combat Anti-Cheat lõi <span className="font-mono text-[#F5F0E6]">Rust/JNI</span> cho Paper, Purpur &amp; Folia 1.20–1.21.11+. Bắt chuẩn từ Ghost tới Blatant — 0 rác GC.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={scrollToEditions}
                className="pill-cream rounded-full px-6 py-3 text-sm font-semibold tracking-tight"
              >
                Tải / Triển Khai Ngay
              </button>
              <a
                href={RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-ghost rounded-full px-5 py-3 text-sm font-medium inline-flex items-center gap-1.5"
              >
                <span>GitHub Releases</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>

          {/* Oversized Dot-Matrix Telemetry & Scroll Cue */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="flex md:flex-col items-center md:items-end justify-between gap-4 border-t md:border-t-0 border-white/15 pt-4 md:pt-0"
          >
            <div className="flex flex-col md:items-end gap-1.5">
              <DotMatrixText
                text="0 GC"
                dotSize={4.8}
                gap={1.8}
                color="#F5F0E6"
                dimColor="rgba(245,240,230,0.1)"
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F5F0E6]/60">
                v2.2.0 NATIVE • 64-TICK HOT PATH
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('combat')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F5F0E6]/70 hover:text-[#F5F0E6] transition-colors"
            >
              <span>Scroll</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

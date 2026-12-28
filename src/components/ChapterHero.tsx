import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { SentinelBlock3D } from '../three/SentinelBlock3D';
import { DotMatrixText } from './DotMatrixText';
import { VniacLogo } from './VniacLogo';
import { useSectionVisible } from './useSectionVisible';
import {
  WebGLErrorBoundary,
  WebGLFallback,
  isWebGLAvailable,
} from './WebGLFallback';
import { PLATFORM_LABEL, RELEASES_URL } from '../data/vniacData';
import { playKeyThock, playScanBlip } from '../utils/soundEngine';

export const ChapterHero: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useSectionVisible(sectionRef, '200px 0px', true);
  const webglOk = useMemo(() => isWebGLAvailable(), []);
  const [flagCount, setFlagCount] = useState(0);
  const [locked, setLocked] = useState(false);
  const [keyPressed, setKeyPressed] = useState(false);
  const lockTimerRef = useRef<number | null>(null);

  const handleScan = () => {
    playKeyThock();
    playScanBlip();
    setKeyPressed(true);
    setTimeout(() => setKeyPressed(false), 140);
    setFlagCount((c) => c + 1);
    setLocked(true);
    if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current);
    lockTimerRef.current = window.setTimeout(() => setLocked(false), 1600);
  };

  const scrollToCatalog = () => {
    playKeyThock();
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="sentinel"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-x-clip overflow-y-clip flex flex-col justify-between"
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 62% 38%, #7F1212 0%, #3A0808 52%, #120303 100%)',
      }}
    >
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

      {/* Diagonal gobo light/shadow sweep */}
      <div className="absolute inset-0 gobo-shadow mix-blend-multiply opacity-90 z-[3]" />

      {/* Full-bleed lazy-mounted interactive 3D Sentinel Block canvas */}
      <div className="absolute inset-0 z-[5]">
        {webglOk && isVisible ? (
          <WebGLErrorBoundary
            fallback={
              <WebGLFallback
                variant="sentinel"
                label="VNIAC // SENTINEL-01"
                readout="0 GC"
              />
            }
          >
            <SentinelBlock3D
              active={isVisible}
              locked={locked}
              flagCount={flagCount}
              onScanPress={handleScan}
            />
          </WebGLErrorBoundary>
        ) : (
          <WebGLFallback
            variant="sentinel"
            label="VNIAC // SENTINEL-01"
            readout="0 GC"
          />
        )}
      </div>

      {/* Bottom editorial vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-[6]"
        style={{
          background:
            'linear-gradient(180deg, rgba(18,3,3,0.34) 0%, rgba(18,3,3,0) 24%, rgba(10,3,3,0.06) 56%, rgba(10,3,3,0.72) 82%, rgba(10,3,3,0.94) 100%)',
        }}
      />

      {/* Top spacer & transient FLAGGED pulse badge */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-20 flex justify-end pointer-events-none min-h-[96px]">
        <AnimatePresence>
          {locked && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -4 }}
              className="self-start rounded-full bg-[#DC2626] border border-[#F5F0E6]/40 text-[#F5F0E6] px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] shadow-[0_0_24px_rgba(220,38,38,0.85)]"
            >
              FLAGGED #{String(flagCount).padStart(2, '0')} • AIM-A LOCK
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Interactive Sculpted Mechanical Keycap Toy (`SCAN`) — z-30 guarantees unobstructed clicks */}
      <div className="hidden md:flex absolute right-[8%] lg:right-[11%] bottom-[29%] z-30 flex-col items-center gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={handleScan}
          aria-label="Nhấn phím SCAN để kích hoạt quét mục tiêu Sentinel"
          className="group relative select-none focus:outline-none cursor-pointer"
        >
          {/* Keycap shadow socket base */}
          <div className="w-[92px] h-[92px] rounded-2xl bg-[#070709] border border-white/15 p-1.5 shadow-[0_18px_36px_rgba(0,0,0,0.65)]">
            <motion.div
              animate={{
                y: keyPressed ? 6 : 0,
                boxShadow: keyPressed
                  ? '0 2px 0 #7F1212, inset 0 1px 0 rgba(255,255,255,0.28)'
                  : '0 8px 0 #7F1212, inset 0 1px 0 rgba(255,255,255,0.38)',
              }}
              transition={{ duration: 0.08 }}
              className="w-full h-[72px] rounded-xl bg-gradient-to-b from-[#EF4444] via-[#DC2626] to-[#B91C1C] border border-[#FCA5A5]/45 flex flex-col items-center justify-center gap-1"
            >
              <VniacLogo compact light className="scale-90" />
              <span className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#FFF5E6]">
                SCAN
              </span>
            </motion.div>
          </div>
        </button>
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#F5F0E6]/55">
          PRESS TO LOCK
        </span>
      </div>

      {/* Foreground Hero Editorial Copy & Dot-Matrix Readout */}
      <div className="relative z-20 isolate max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-6 sm:pb-10 pt-[43vh] md:pt-0 pointer-events-none">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 sm:gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl pointer-events-auto"
          >
            <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#F5F0E6]/78 mb-3">
              {PLATFORM_LABEL}
            </div>
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-[-0.03em] leading-[1.05] text-[#F5F0E6]">
              Bảo Vệ PvP Ở Tầng Mã Máy.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#F5F0E6]/82 leading-relaxed max-w-lg">
              Combat Anti-Cheat lõi{' '}
              <span className="font-mono text-[#F5F0E6]">Rust/JNI</span> cho Paper,
              Purpur &amp; Folia 1.20–1.21.11+. Bắt chuẩn từ Ghost tới Blatant — 0 rác GC.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="pill-cream rounded-full px-6 py-3 text-sm font-semibold tracking-tight"
              >
                Tải / Triển Khai Ngay
              </button>
              <a
                href={RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playKeyThock()}
                className="pill-ghost rounded-full px-5 py-3 text-sm font-medium inline-flex items-center gap-1.5"
              >
                <span>GitHub Releases</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              {/* Mobile-friendly inline SCAN keycap button */}
              <button
                type="button"
                onClick={handleScan}
                className="md:hidden rounded-full px-4 py-3 bg-[#DC2626] text-[#FFF5E6] font-mono text-xs font-bold uppercase tracking-[0.16em] active:scale-95 transition-transform shadow-lg"
              >
                SCAN #{String(flagCount).padStart(2, '0')}
              </button>
            </div>
          </motion.div>

          {/* Live Dot-Matrix FLAGS counter + 0 GC */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="flex md:flex-col items-center md:items-end justify-between gap-4 border-t md:border-t-0 border-white/15 pt-4 md:pt-0 pointer-events-auto"
          >
            <div className="flex items-end gap-5">
              <div className="flex flex-col md:items-end gap-1">
                <DotMatrixText
                  text={String(flagCount).padStart(2, '0')}
                  dotSize={4.2}
                  gap={1.6}
                  color={locked ? '#EF4444' : '#F5F0E6'}
                  dimColor="rgba(245,240,230,0.12)"
                />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F87171]">
                  FLAGS
                </span>
              </div>
              <div className="flex flex-col md:items-end gap-1">
                <DotMatrixText
                  text="0 GC"
                  dotSize={4.2}
                  gap={1.6}
                  color="#F5F0E6"
                  dimColor="rgba(245,240,230,0.1)"
                />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F5F0E6]/60">
                  HOT PATH
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playKeyThock();
                document
                  .getElementById('combat')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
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

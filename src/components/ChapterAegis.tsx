import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Crosshair } from 'lucide-react';
import { AegisBeacon3D } from '../three/AegisBeacon3D';
import { DotMatrixText } from './DotMatrixText';
import { useSectionVisible } from './useSectionVisible';
import {
  WebGLErrorBoundary,
  WebGLFallback,
  isWebGLAvailable,
} from './WebGLFallback';
import { RELEASES_URL } from '../data/vniacData';
import { playAegisLock, playUiTick } from '../utils/soundEngine';

/**
 * Chapter 1 (Hero): Strict Zero-Overlap Architectural Split Stage.
 * Left column holds copy, actions & dot-matrix specs. Right box holds unobstructed AegisBeacon3D.
 */
export const ChapterAegis: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useSectionVisible(sectionRef, '220px 0px', true);
  const webglOk = useMemo(() => isWebGLAvailable(), []);
  const [scanned, setScanned] = useState(false);
  const [flagCount, setFlagCount] = useState(0);

  const handleScanToggle = () => {
    const next = !scanned;
    setScanned(next);
    if (next) setFlagCount((c) => c + 1);
    playAegisLock(next);
  };

  return (
    <section
      id="aegis"
      ref={sectionRef}
      className="relative min-h-screen w-full bg-[#09090B] text-[#F4F2ED] border-b border-white/[0.08] overflow-x-clip flex flex-col justify-center"
      style={{
        background:
          'radial-gradient(ellipse 65% 60% at 72% 46%, rgba(127, 18, 18, 0.28) 0%, rgba(17, 17, 21, 0.96) 52%, #09090B 100%)',
      }}
    >
      <div className="absolute inset-0 anodized-grain" />

      {/* Subtle architectural edge-to-edge backdrop header behind grid */}
      <div
        className="absolute inset-x-0 bottom-0 flex justify-center overflow-hidden opacity-[0.04]"
        aria-hidden="true"
      >
        <span className="backdrop-display text-[26vw] text-[#F4F2ED]">
          VNIAC
        </span>
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-24 pb-12 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Dedicated 3D Stage Box (First on mobile, Right on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="relative w-full h-[340px] sm:h-[460px] lg:h-[620px] rounded-3xl border border-white/[0.08] bg-[#0D0D11]/70 overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
              {/* Minimal corner coordinate markers inside stage perimeter */}
              <div className="absolute top-4 left-5 z-10 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4F2ED]/45 pointer-events-none">
                01 / AEGIS BEACON CORE
              </div>
              <div className="absolute top-4 right-5 z-10 font-mono text-[10px] uppercase tracking-[0.18em] flex items-center gap-2 pointer-events-none">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    scanned ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                  }`}
                />
                <span className={scanned ? 'text-[#EF4444]' : 'text-[#F4F2ED]/55'}>
                  {scanned ? `SPRT LOCKED • FLAGS +${flagCount}` : 'ARMED • 20 TPS'}
                </span>
              </div>

              {webglOk && isVisible ? (
                <WebGLErrorBoundary
                  fallback={
                    <WebGLFallback
                      variant="sentinel"
                      label="AEGIS BEACON CORE"
                      readout="0 GC"
                    />
                  }
                >
                  <AegisBeacon3D active={isVisible} scanned={scanned} />
                </WebGLErrorBoundary>
              ) : (
                <WebGLFallback
                  variant="sentinel"
                  label="AEGIS BEACON CORE"
                  readout="0 GC"
                />
              )}

              <div className="absolute bottom-4 left-5 right-5 z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#F4F2ED]/40 pointer-events-none">
                <span>64-TICK ZERO-GC RING</span>
                <span>{scanned ? 'F3+B CAGE ACTIVE' : 'MOVE TO ORBIT'}</span>
              </div>
            </div>
          </div>

          {/* Dedicated Editorial Column (Zero overlap with 3D geometry) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 lg:order-1 lg:col-span-5 flex flex-col justify-center"
          >
            <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#EF4444] font-medium">
              VNIAC v2.2.0 • JAVA 21+ • PAPER / PURPUR / FOLIA 1.20–1.21.11+
            </div>

            <h1 className="mt-4 font-arch text-4xl sm:text-5xl xl:text-[56px] font-bold tracking-[-0.03em] leading-[1.06] text-[#F4F2ED]">
              Bảo Vệ PvP Ở Tầng Mã Máy.
            </h1>

            <p className="mt-5 text-sm sm:text-base text-[#F4F2ED]/72 leading-relaxed max-w-lg">
              Combat Anti-Cheat lõi Native Rust/JNI (
              <span className="font-mono text-[#F4F2ED]">80.2 KB</span>). Bắt chuẩn từ Ghost tới Blatant — không tạo rác GC, không tụt TPS.
            </p>

            {/* Tactile Interactive Trigger Button */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleScanToggle}
                className={`rounded-full px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-all border ${
                  scanned
                    ? 'bg-[#DC2626] border-[#EF4444] text-[#F4F2ED] shadow-[0_0_24px_rgba(220,38,38,0.45)]'
                    : 'bg-[#18181D] border-[#DC2626]/70 text-[#F4F2ED] hover:bg-[#DC2626]'
                }`}
              >
                <Crosshair className="w-4 h-4" />
                <span>{scanned ? 'THU GỌN GIÁP (RESET)' : 'KÍCH HOẠT QUÉT (SCAN)'}</span>
              </button>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playUiTick();
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn-alabaster rounded-full px-6 py-3 text-sm font-semibold"
              >
                Triển Khai Ngay
              </button>
              <a
                href={RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playUiTick()}
                className="btn-hairline rounded-full px-5 py-3 text-sm font-medium inline-flex items-center gap-1.5"
              >
                <span>GitHub Releases</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            {/* Architectural Dot-Matrix Telemetry Row */}
            <div className="mt-10 pt-6 border-t border-white/[0.1] grid grid-cols-2 sm:grid-cols-4 gap-5">
              {[
                { val: '80.2KB', label: 'NATIVE BIN' },
                { val: '0 GC', label: 'HOT PATH' },
                { val: '64T', label: 'RING CTX' },
                { val: '20 TPS', label: 'STABILITY' },
              ].map((m) => (
                <div key={m.label} className="space-y-1.5">
                  <DotMatrixText
                    text={m.val}
                    dotSize={2.6}
                    gap={1.0}
                    color={m.label === 'HOT PATH' && scanned ? '#EF4444' : '#F4F2ED'}
                    dimColor="rgba(244,242,237,0.08)"
                    glow={false}
                  />
                  <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4F2ED]/45">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

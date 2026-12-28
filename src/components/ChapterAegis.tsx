import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Crosshair } from 'lucide-react';
import { ShaderField } from './ShaderField';
import { AegisCoreVisual } from './AegisCoreVisual';
import { DotMatrixText } from './DotMatrixText';
import { RELEASES_URL } from '../data/vniacData';
import { playAegisLock, playUiTick } from '../utils/soundEngine';
import { EXPO_OUT } from '../utils/motion';

/**
 * Chapter 1 (Hero): Full-bleed GLSL WebGL atmospheric shader + masked headline reveals
 * + scroll-driven parallax depth + strict zero-overlap CSS 3D Aegis Core visual.
 */
export const ChapterAegis: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [scanned, setScanned] = useState(false);
  const [flagCount, setFlagCount] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -28]);

  const handleScanToggle = () => {
    const next = !scanned;
    setScanned(next);
    if (next) setFlagCount((c) => c + 1);
    playAegisLock(next);
  };

  const headlineLines = ['Bảo Vệ PvP', 'Ở Tầng Mã Máy.'];

  return (
    <section
      id="aegis"
      ref={sectionRef}
      className="relative min-h-screen w-full bg-[#09090B] text-[#FAFAFA] border-b border-white/[0.08] overflow-x-clip flex items-center"
    >
      {/* Full-bleed GLSL WebGL atmospheric light-field background */}
      <div className="absolute inset-0 z-0">
        <ShaderField intensity={scanned ? 1 : 0} />
      </div>
      <div className="absolute inset-0 anodized-grain z-[1]" />

      {/* Subtle architectural display watermark */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 flex justify-center overflow-hidden opacity-[0.035] z-[1] pointer-events-none"
      >
        <span className="backdrop-display text-[25vw] text-[#FAFAFA]">VNIAC</span>
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-24 pb-14 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Dedicated Editorial Column with Masked Line-by-Line Reveals */}
          <motion.div
            style={{ y: textY }}
            className="order-2 lg:order-1 lg:col-span-5 flex flex-col justify-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EXPO_OUT }}
              className="font-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#EF4444] font-medium sm:whitespace-nowrap"
            >
              VNIAC v2.2.0 • JAVA 21+ • PAPER / PURPUR / FOLIA 1.20–1.21.11+
            </motion.div>

            <h1 className="mt-4 font-arch text-4xl sm:text-5xl xl:text-[58px] font-bold tracking-[-0.04em] leading-[1.02] text-[#FAFAFA]">
              {headlineLines.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <motion.span
                    className="block"
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{
                      duration: 0.78,
                      delay: 0.08 + i * 0.09,
                      ease: EXPO_OUT,
                    }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: EXPO_OUT }}
              className="mt-5 text-sm sm:text-base text-[#A1A1AA] leading-relaxed max-w-lg"
            >
              Combat Anti-Cheat lõi Native Rust/JNI (
              <span className="font-mono text-[#FAFAFA]">80.2 KB</span>). Bắt chuẩn từ Ghost tới Blatant — không tạo rác GC, giữ vững 20 TPS.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.34, ease: EXPO_OUT }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={handleScanToggle}
                className={`rounded-full px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-all border active:scale-[0.97] ${
                  scanned
                    ? 'bg-[#DC2626] border-[#EF4444] text-[#FAFAFA] shadow-[0_0_26px_rgba(220,38,38,0.48)]'
                    : 'bg-[#18181C] border-[#DC2626]/70 text-[#FAFAFA] hover:bg-[#DC2626]'
                }`}
              >
                <Crosshair className="w-4 h-4" />
                <span>{scanned ? 'THU GỌN KHUNG (RESET)' : 'KÍCH HOẠT QUÉT (SCAN)'}</span>
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.42, ease: EXPO_OUT }}
              className="mt-4 flex flex-wrap items-center gap-3"
            >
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
            </motion.div>

            {/* Architectural Dot-Matrix Telemetry Row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.52, ease: EXPO_OUT }}
              className="mt-10 pt-6 border-t border-white/[0.1] grid grid-cols-2 sm:flex sm:items-end sm:justify-between gap-x-5 gap-y-5"
            >
              {[
                { val: '80.2KB', label: 'NATIVE BIN' },
                { val: '0 GC', label: 'HOT PATH' },
                { val: '64T', label: 'RING CTX' },
                { val: '20 TPS', label: 'STABILITY' },
              ].map((m) => (
                <div key={m.label} className="space-y-1.5 shrink-0">
                  <DotMatrixText
                    text={m.val}
                    dotSize={2.4}
                    gap={0.9}
                    color={m.label === 'HOT PATH' && scanned ? '#EF4444' : '#FAFAFA'}
                    dimColor="rgba(250,250,250,0.09)"
                    glow={false}
                  />
                  <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#A1A1AA]">
                    {m.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Dedicated Unobstructed CSS 3D Stage */}
          <motion.div
            style={{ y: visualY }}
            className="order-1 lg:order-2 lg:col-span-7"
          >
            <div className="relative w-full h-[360px] sm:h-[460px] lg:h-[580px] rounded-3xl border border-white/[0.1] bg-[#111114]/65 backdrop-blur-sm overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_32px_90px_rgba(0,0,0,0.68)]">
              <div className="absolute top-3.5 sm:top-4 left-4 sm:left-5 z-10 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#A1A1AA] pointer-events-none whitespace-nowrap">
                <span className="sm:hidden">01 / AEGIS CORE</span>
                <span className="hidden sm:inline">01 / AEGIS BEACON CORE</span>
              </div>
              <div className="absolute top-3.5 sm:top-4 right-4 sm:right-5 z-10 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.18em] flex items-center gap-1.5 sm:gap-2 pointer-events-none whitespace-nowrap">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    scanned ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                  }`}
                />
                <span className={scanned ? 'text-[#EF4444]' : 'text-[#A1A1AA]'}>
                  {scanned ? (
                    <>
                      <span className="sm:hidden">LOCKED • +{flagCount}</span>
                      <span className="hidden sm:inline">SPRT LOCKED • +{flagCount}</span>
                    </>
                  ) : (
                    <>
                      <span className="sm:hidden">ARMED</span>
                      <span className="hidden sm:inline">ARMED • 20 TPS</span>
                    </>
                  )}
                </span>
              </div>

              <AegisCoreVisual scanned={scanned} flagCount={flagCount} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

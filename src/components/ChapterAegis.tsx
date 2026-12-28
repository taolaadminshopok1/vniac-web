import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Crosshair } from 'lucide-react';
import { ShaderField } from './ShaderField';
import { HeroRadarConsole } from './HeroRadarConsole';
import { DotMatrixText } from './DotMatrixText';
import { RELEASES_URL } from '../data/vniacData';
import { playAegisLock, playUiTick } from '../utils/soundEngine';
import { EXPO_OUT } from '../utils/motion';
import type { ChapterNavTarget } from './ArchitecturalMenu';

interface ChapterAegisProps {
  onNavigate: (target: ChapterNavTarget) => void;
}

/**
 * Chapter 1 (Hero): Deep Matte Obsidian #09090B + GLSL architectural grid & crimson
 * tactical spotlight, masked headline reveals, scroll-linked parallax, and live
 * CSS 3D tilt-reactive 60fps Minecraft PvP Radar Console.
 */
export const ChapterAegis: React.FC<ChapterAegisProps> = ({ onNavigate }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [scanned, setScanned] = useState(false);
  const [flagCount, setFlagCount] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -24]);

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
      {/* Full-bleed GLSL WebGL atmospheric grid & tactical spotlight */}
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

      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-24 pb-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Dedicated Editorial Column */}
          <motion.div
            style={{ y: textY }}
            className="order-2 lg:order-1 lg:col-span-5 flex flex-col justify-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.5, ease: EXPO_OUT }}
              className="inline-flex items-center gap-2 self-start rounded-full border border-[#DC2626]/40 bg-[#DC2626]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#EF4444]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
              <span>v2.2.0 Native • Paper / Purpur / Folia 1.20–1.21.11+</span>
            </motion.div>

            <h1 className="mt-4 font-arch text-4xl sm:text-5xl xl:text-[58px] font-bold tracking-[-0.04em] leading-[1.02] text-[#FAFAFA]">
              {headlineLines.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <motion.span
                    className="block"
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{
                      duration: 0.72,
                      delay: 0.56 + i * 0.08,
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
              transition={{ duration: 0.6, delay: 0.7, ease: EXPO_OUT }}
              className="mt-5 text-sm sm:text-base text-[#A1A1AA] leading-relaxed max-w-lg"
            >
              Combat Anti-Cheat lõi Native Rust/JNI (
              <span className="font-mono text-[#FAFAFA]">80.2 KB</span>). Bắt chuẩn từ Ghost tới Blatant — không tạo rác GC, giữ vững 20 TPS.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.78, ease: EXPO_OUT }}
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
                <span>{scanned ? 'ĐANG KHÓA (RESET LOCK)' : 'KÍCH HOẠT QUÉT (SCAN)'}</span>
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.86, ease: EXPO_OUT }}
              className="mt-4 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={() => {
                  playUiTick();
                  onNavigate({ id: 'catalog', label: '05 / Catalog & FAQ', accent: '#FAFAFA' });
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
              transition={{ duration: 0.65, delay: 0.94, ease: EXPO_OUT }}
              className="mt-9 pt-6 border-t border-white/[0.1] grid grid-cols-2 sm:flex sm:items-end sm:justify-between gap-x-5 gap-y-5"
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

          {/* Dedicated CSS 3D Tilt-Reactive Tactical PvP Radar Console */}
          <motion.div
            style={{ y: visualY }}
            className="order-1 lg:order-2 lg:col-span-7"
          >
            <HeroRadarConsole
              scanned={scanned}
              flagCount={flagCount}
              onScanToggle={handleScanToggle}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

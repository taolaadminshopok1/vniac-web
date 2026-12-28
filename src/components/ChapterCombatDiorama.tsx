import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CombatDiorama3D } from '../three/CombatDiorama3D';
import { useSectionVisible } from './useSectionVisible';
import {
  WebGLErrorBoundary,
  WebGLFallback,
  isWebGLAvailable,
} from './WebGLFallback';
import { COMBAT_STEPS } from '../data/vniacData';
import { playTabSelect, playUiTick } from '../utils/soundEngine';
import type { SpecsTab } from './SpecsModal';

interface ChapterCombatDioramaProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

const PILL_LABELS = [
  { id: 'aim', short: 'AimA–D', sub: 'GCD & 64-Tick' },
  { id: 'crystal', short: 'CrystalAuraA', sub: 'Bù Ping' },
  { id: 'mace', short: 'MaceSwapA', sub: 'Meta 1.21+' },
  { id: 'reach', short: 'Reach / WallHit', sub: '2 Tầng' },
  { id: 'click', short: 'Click / Totem', sub: 'RNG Exempt' },
];

/**
 * Chapter 2: Unobstructed 3D Isometric Minecraft Tactical Diorama Table
 * with clean pill switcher and specs strip strictly BELOW the stage.
 */
export const ChapterCombatDiorama: React.FC<ChapterCombatDioramaProps> = ({
  onOpenSpecs,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useSectionVisible(sectionRef, '260px 0px', false);
  const webglOk = useMemo(() => isWebGLAvailable(), []);
  const [step, setStep] = useState(0);
  const active = COMBAT_STEPS[step] ?? COMBAT_STEPS[0];

  return (
    <section
      id="combat"
      ref={sectionRef}
      className="relative scroll-mt-16 bg-[#111115] text-[#F4F2ED] border-b border-white/[0.08] py-20 sm:py-24 overflow-x-clip"
    >
      <div className="absolute inset-0 anodized-grain" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Clean Header Row Outside 3D Stage */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#EF4444]">
              02 / HOLOGRAPHIC COMBAT DIORAMA
            </div>
            <h2 className="mt-2 font-arch text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em]">
              Sa Bàn Kiểm Tra Chiến Đấu 3D
            </h2>
          </div>
          <div className="font-mono text-xs text-[#F4F2ED]/55 uppercase tracking-[0.14em]">
            LATENCY: <span className="text-[#10B981]">0.02ms</span> • 12 ACTIVE CHECKS
          </div>
        </div>

        {/* Dedicated Unobstructed 3D Diorama Stage */}
        <div className="relative w-full h-[320px] sm:h-[440px] lg:h-[520px] rounded-3xl border border-white/[0.08] bg-[#0B0B0F] overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.58)]">
          <div className="absolute top-4 left-5 z-10 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4F2ED]/45 pointer-events-none">
            {active.badge} / {active.code}
          </div>
          <div className="absolute top-4 right-5 z-10 font-mono text-[10px] uppercase tracking-[0.18em] text-[#EF4444] pointer-events-none">
            3D VOXEL SIMULATION
          </div>

          {webglOk && isVisible ? (
            <WebGLErrorBoundary
              fallback={
                <WebGLFallback
                  variant="combat"
                  label="COMBAT DIORAMA"
                  readout={active.switchLabel}
                />
              }
            >
              <CombatDiorama3D active={isVisible} step={step} />
            </WebGLErrorBoundary>
          ) : (
            <WebGLFallback
              variant="combat"
              label="COMBAT DIORAMA"
              readout={active.switchLabel}
            />
          )}
        </div>

        {/* Clean Pill Tabs Strictly Below Stage */}
        <div
          className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar"
          role="tablist"
          aria-label="Combat diorama modules"
        >
          {PILL_LABELS.map((item, idx) => {
            const isSelected = step === idx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  playTabSelect();
                  setStep(idx);
                }}
                className={`shrink-0 rounded-full px-4 sm:px-5 py-2.5 border font-mono text-xs transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#F4F2ED] text-[#09090B] border-[#F4F2ED] font-semibold'
                    : 'bg-[#0D0D11] text-[#F4F2ED]/68 border-white/15 hover:border-white/40 hover:text-[#F4F2ED]'
                }`}
              >
                <span>{item.short}</span>
                <span className={isSelected ? 'text-[#DC2626]' : 'text-[#F4F2ED]/35'}>
                  • {item.sub}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Specs Strip Below Tabs */}
        <div className="mt-4 pt-6 border-t border-white/[0.1] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F4F2ED]">
                  {active.title}
                </h3>
                <p className="mt-2 text-sm text-[#F4F2ED]/70 leading-relaxed max-w-2xl">
                  {active.summary}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-2.5">
            {active.telemetry.map((tm) => (
              <div
                key={tm.label}
                className="px-3 py-1.5 rounded-lg border border-white/10 bg-[#0B0B0F] font-mono text-[10px]"
              >
                <span className="text-[#F4F2ED]/45 mr-1.5">{tm.label}</span>
                <span
                  className={
                    tm.tone === 'crimson'
                      ? 'text-[#EF4444]'
                      : tm.tone === 'ok'
                        ? 'text-[#10B981]'
                        : 'text-[#F4F2ED]'
                  }
                >
                  {tm.value}
                </span>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                playUiTick();
                onOpenSpecs('checks');
              }}
              className="btn-hairline rounded-full px-4 py-2 text-xs font-medium"
            >
              Xem Danh Sách Check Đầy Đủ
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

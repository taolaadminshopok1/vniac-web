import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CombatVisualizerCanvas } from './CombatVisualizerCanvas';
import { SpotlightCard } from './SpotlightCard';
import { COMBAT_STEPS } from '../data/vniacData';
import { playTabSelect, playUiTick } from '../utils/soundEngine';
import { EXPO_OUT, TACTILE_SPRING } from '../utils/motion';
import type { SpecsTab } from './SpecsModal';

interface ChapterCombatDioramaProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

const TABS = [
  { id: 'aim', short: 'AimA–D', sub: 'GCD 64T' },
  { id: 'crystal', short: 'CrystalAuraA', sub: 'Bù Ping' },
  { id: 'mace', short: 'MaceSwapA', sub: '1.21+' },
  { id: 'reach', short: 'Reach / WallHit', sub: 'Simulator' },
  { id: 'click', short: 'Click / Totem', sub: 'RNG Exempt' },
];

/**
 * Chapter 2: High-DPI Live Telemetry Oscilloscope replacing primitive 3D sculpting.
 * Includes `layoutId` spring tabs + interactive Reach/WallHit simulator controls.
 */
export const ChapterCombatDiorama: React.FC<ChapterCombatDioramaProps> = ({
  onOpenSpecs,
}) => {
  const [step, setStep] = useState(0);
  const [simReach, setSimReach] = useState(3.42);
  const [wallEnabled, setWallEnabled] = useState(true);
  const active = COMBAT_STEPS[step] ?? COMBAT_STEPS[0];

  return (
    <section
      id="combat"
      className="relative scroll-mt-16 bg-[#09090B] text-[#FAFAFA] border-b border-white/[0.08] py-12 sm:py-16 overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Scroll-linked masked reveal header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: EXPO_OUT }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5"
        >
          <div>
            <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#EF4444]">
              02 / REAL-TIME TELEMETRY OSCILLOSCOPE
            </div>
            <h2 className="mt-1.5 font-arch text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.035em] leading-[1.06]">
              Mô Phỏng Kiểm Tra Combat Trực Tiếp
            </h2>
          </div>
          <div className="font-mono text-xs text-[#A1A1AA] uppercase tracking-[0.14em]">
            LATENCY <span className="text-[#10B981]">0.02ms</span> • 12 ACTIVE CHECKS
          </div>
        </motion.div>

        {/* `layoutId` spring-driven sliding tab bar */}
        <div
          className="mb-4 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-white/[0.08]"
          role="tablist"
          aria-label="Combat detection checks"
        >
          {TABS.map((item, idx) => {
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
                className={`relative shrink-0 px-4 py-2.5 font-mono text-xs transition-colors flex items-center gap-2 whitespace-nowrap ${
                  isSelected
                    ? 'text-[#FAFAFA] font-semibold'
                    : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="combat-active-tab"
                    transition={TACTILE_SPRING}
                    className="absolute inset-x-1 bottom-0 h-[2px] bg-[#DC2626]"
                  />
                )}
                <span>{item.short}</span>
                <span className={isSelected ? 'text-[#EF4444]' : 'text-[#52525B]'}>
                  {item.sub}
                </span>
              </button>
            );
          })}
        </div>

        {/* High-DPI Canvas 2D Visualizer inside Elevated Specular Frame */}
        <SpotlightCard className="rounded-3xl">
          <div className="relative w-full h-[300px] sm:h-[340px] lg:h-[370px]">
            <CombatVisualizerCanvas
              step={step}
              simReach={simReach}
              wallEnabled={wallEnabled}
            />
          </div>

          {/* Interactive Reach/WallHit Simulator Toolbar (only shown on step 3) */}
          <AnimatePresence>
            {step === 3 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: EXPO_OUT }}
                className="overflow-hidden border-t border-white/[0.08] bg-[#18181C]/70"
              >
                <div className="px-5 sm:px-7 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs">
                  <div className="flex items-center gap-4 flex-1 max-w-md">
                    <label htmlFor="reach-sim" className="text-[#A1A1AA] shrink-0">
                      Khoảng cách đánh
                    </label>
                    <input
                      id="reach-sim"
                      type="range"
                      min={2.5}
                      max={4.0}
                      step={0.02}
                      value={simReach}
                      onChange={(e) => setSimReach(Number(e.target.value))}
                      className="vniac-slider flex-1"
                    />
                    <span
                      className={`w-12 text-right font-semibold ${
                        simReach > 3.005 ? 'text-[#EF4444]' : 'text-[#10B981]'
                      }`}
                    >
                      {simReach.toFixed(2)}b
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playTabSelect();
                      setWallEnabled((v) => !v);
                    }}
                    className={`self-start sm:self-auto rounded-full px-4 py-1.5 border text-[11px] uppercase tracking-[0.12em] transition-colors ${
                      wallEnabled
                        ? 'bg-[#DC2626]/20 border-[#DC2626] text-[#EF4444]'
                        : 'bg-white/5 border-white/15 text-[#A1A1AA]'
                    }`}
                  >
                    Tường cản: {wallEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </SpotlightCard>

        {/* Clean Specs Strip Below Stage */}
        <div className="mt-4 pt-4 border-t border-white/[0.08] grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EXPO_OUT }}
              >
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#FAFAFA]">
                  {active.title}
                </h3>
                <p className="mt-2 text-sm text-[#A1A1AA] leading-relaxed max-w-2xl">
                  {active.summary}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-2.5">
            {active.telemetry.map((tm) => (
              <div
                key={tm.label}
                className="px-3 py-1.5 rounded-lg border border-white/[0.1] bg-[#111114] font-mono text-[10px]"
              >
                <span className="text-[#A1A1AA] mr-1.5">{tm.label}</span>
                <span
                  className={
                    tm.tone === 'crimson'
                      ? 'text-[#EF4444]'
                      : tm.tone === 'ok'
                        ? 'text-[#10B981]'
                        : 'text-[#FAFAFA]'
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

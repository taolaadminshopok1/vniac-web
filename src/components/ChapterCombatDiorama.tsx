import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { CombatVisualizerCanvas } from './CombatVisualizerCanvas';
import { MaskedHeadline } from './MaskedHeadline';
import { SpotlightCard } from './SpotlightCard';
import { COMBAT_STEPS } from '../data/vniacData';
import { playTabSelect, playUiTick } from '../utils/soundEngine';
import { EXPO_OUT, TACTILE_SPRING } from '../utils/motion';
import type { SpecsTab } from './SpecsModal';

interface ChapterCombatDioramaProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

const TABS = [
  { id: 'aim', short: 'AimA–D', sub: 'GCD 64T', sprt: 99.4, fp: 0.08, ticks: 64 },
  { id: 'crystal', short: 'CrystalAuraA', sub: 'Bù Ping', sprt: 97.8, fp: 0.14, ticks: 48 },
  { id: 'mace', short: 'MaceSwapA', sub: '1.21+', sprt: 96.2, fp: 0.19, ticks: 32 },
  { id: 'reach', short: 'Reach / Hitbox', sub: 'WallHit', sprt: 99.8, fp: 0.02, ticks: 16 },
  { id: 'click', short: 'Clicker / Totem', sub: 'Exempt', sprt: 98.1, fp: 0.11, ticks: 64 },
];

/**
 * Chapter 2 (COMBAT ENGINE): Interactive split showcase driving a 60fps pixel-art
 * Minecraft PvP Canvas visualizer paired with live SPRT probability meters.
 */
export const ChapterCombatDiorama: React.FC<ChapterCombatDioramaProps> = ({
  onOpenSpecs,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [simReach, setSimReach] = useState(3.42);
  const [wallEnabled, setWallEnabled] = useState(true);
  const active = COMBAT_STEPS[step] ?? COMBAT_STEPS[0];
  const meta = TABS[step] ?? TABS[0];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const stageY = useTransform(scrollYProgress, [0, 1], [18, -18]);

  const dynamicSprt =
    step === 3
      ? wallEnabled
        ? 99.9
        : simReach > 3.005
          ? Math.min(99.8, 72 + (simReach - 3.0) * 42)
          : Math.max(4.2, (simReach - 2.5) * 18)
      : meta.sprt;
  const isFlagging = step !== 3 || wallEnabled || simReach > 3.005;

  return (
    <section
      id="combat"
      ref={sectionRef}
      className="relative scroll-mt-16 bg-[#09090B] text-[#FAFAFA] border-b border-white/[0.08] py-12 sm:py-16 overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
          <div>
            <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#EF4444]">
              02 / COMBAT ENGINE
            </div>
            <MaskedHeadline className="mt-1.5 font-arch text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.035em] leading-[1.08]">
              Mô Phỏng Kiểm Tra Combat Trực Tiếp
            </MaskedHeadline>
          </div>
          <div className="font-mono text-xs text-[#A1A1AA] uppercase tracking-[0.14em]">
            LATENCY <span className="text-[#10B981]">0.02ms</span> • 12 ACTIVE CHECKS
          </div>
        </div>

        {/* `layoutId` spring-animated sliding tab pills with edge scroll fade */}
        <div className="relative mb-5">
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 pr-10 no-scrollbar border-b border-white/[0.08]"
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
          <div
            aria-hidden="true"
            className="pointer-events-none sm:hidden absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#09090B] to-transparent"
          />
        </div>

        {/* Interactive Split Showcase: Canvas Left + Live SPRT Meters Right */}
        <motion.div
          style={{ y: stageY }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
        >
          <SpotlightCard className="lg:col-span-8 rounded-3xl flex flex-col">
            <div className="relative w-full h-[300px] sm:h-[340px] lg:h-[375px] flex-1">
              <CombatVisualizerCanvas
                step={step}
                simReach={simReach}
                wallEnabled={wallEnabled}
              />
            </div>

            <AnimatePresence>
              {step === 3 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: EXPO_OUT }}
                  className="overflow-hidden border-t border-white/[0.08] bg-[#18181C]/70"
                >
                  <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs">
                    <div className="flex items-center gap-3 flex-1 max-w-md">
                      <label htmlFor="reach-sim" className="text-[#A1A1AA] shrink-0">
                        Tầm đánh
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

          {/* Right Split Panel: Check Breakdown + Live SPRT Probability Meters */}
          <SpotlightCard className="lg:col-span-4 rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: EXPO_OUT }}
                >
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#EF4444]">
                    {active.badge} • {active.code}
                  </div>
                  <h3 className="mt-2 text-lg sm:text-xl font-bold tracking-tight text-[#FAFAFA] leading-snug">
                    {active.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                    {active.summary}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Live SPRT Statistical Probability Meters */}
            <div className="space-y-3.5 pt-4 border-t border-white/[0.08] font-mono text-[11px]">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                <span>SPRT ENGINE METERS</span>
                <span className={isFlagging ? 'text-[#EF4444]' : 'text-[#10B981]'}>
                  {isFlagging ? 'THRESHOLD HIT' : 'NORMAL'}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">H₁ Confidence</span>
                  <span className={isFlagging ? 'text-[#EF4444] font-semibold' : 'text-[#10B981] font-semibold'}>
                    {dynamicSprt.toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 rounded-sm bg-white/[0.07] overflow-hidden">
                  <motion.div
                    animate={{ width: `${dynamicSprt}%` }}
                    transition={TACTILE_SPRING}
                    className={`h-full ${isFlagging ? 'bg-[#DC2626]' : 'bg-[#10B981]'}`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">False-Positive α</span>
                  <span className="text-[#10B981]">{meta.fp.toFixed(2)}%</span>
                </div>
                <div className="h-1.5 rounded-sm bg-white/[0.07] overflow-hidden">
                  <motion.div
                    animate={{ width: `${Math.min(100, meta.fp * 140)}%` }}
                    transition={TACTILE_SPRING}
                    className="h-full bg-[#10B981]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">Ring Window</span>
                  <span className="text-[#FAFAFA]">{meta.ticks} / 64 ticks</span>
                </div>
                <div className="h-1.5 rounded-sm bg-white/[0.07] overflow-hidden">
                  <motion.div
                    animate={{ width: `${(meta.ticks / 64) * 100}%` }}
                    transition={TACTILE_SPRING}
                    className="h-full bg-[#FAFAFA]/80"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playUiTick();
                onOpenSpecs('checks');
              }}
              className="btn-hairline mt-2 w-full rounded-full px-4 py-2.5 text-xs font-medium"
            >
              Xem Danh Sách Check Đầy Đủ
            </button>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
};

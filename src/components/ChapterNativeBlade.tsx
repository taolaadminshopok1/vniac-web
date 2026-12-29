import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { NativeStack3D } from './NativeStack3D';
import { MaskedHeadline } from './MaskedHeadline';
import { SpotlightCard } from './SpotlightCard';
import { DotMatrixText } from './DotMatrixText';
import { playTabSelect, playUiTick } from '../utils/soundEngine';
import { EXPO_OUT, TACTILE_SPRING } from '../utils/motion';
import type { SpecsTab } from './SpecsModal';

interface ChapterNativeBladeProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

const BLADE_STEPS = [
  {
    id: 'arch',
    tab: 'Kiến Trúc 5 Tầng',
    code: '01 / 5-LAYER STACK',
    title: 'Kiến Trúc Kính 3D — Từ Server Bridge Đến Mã Máy',
    desc: 'Layer 1 Paper/Purpur/Folia Bridge → Layer 2 PacketEvents Zero-GC Bus → Layer 3 Rust #![no_std] JNI Die (80.2 KB) → Layer 4 Layer 7 OBF Shield → Layer 5 Bộ nạp 3-OS.',
    explode: 1.0,
    metric: '5 LAYERS',
  },
  {
    id: 'rust',
    tab: 'Rust #![no_std] (80.2 KB)',
    code: '02 / SILICON DIE',
    title: 'Lõi Native Rust #![no_std] JNI — Chỉ 80.2 KB',
    desc: 'Thuật toán thống kê SPRT và ngữ cảnh 64-tick chạy trực tiếp ở mã máy với Zero-GC hot path — không sinh rác bộ nhớ, giữ vững 20 TPS khi PvP đông.',
    explode: 0.72,
    metric: '80.2KB',
  },
  {
    id: 'os',
    tab: '3-OS Loader',
    code: '03 / MULTI-OS LOADER',
    title: 'Linux x64, ARM64 & Windows x64 Trong 1 JAR',
    desc: 'Không cần cài Rust hay biên dịch thủ công. Chỉ cần thả 1 file .jar vào plugins/, bộ nạp tự chọn đúng binary (.so / .dll) theo OS và kiến trúc VPS.',
    explode: 0.85,
    metric: '3 OS',
  },
  {
    id: 'obf',
    tab: 'Layer 7 OBF',
    code: '04 / SECURITY SHIELD',
    title: 'Layer 7 OBF & RegisterNatives Shield',
    desc: 'Ánh xạ JNI hoàn toàn qua RegisterNatives, lược bỏ symbol khỏi file binary, bảo vệ chống can thiệp (anti-tamper) và không để lộ đường fallback sang Java.',
    explode: 0.62,
    metric: 'L7 OBF',
  },
  {
    id: 'coexist',
    tab: 'Bridge / Coexist',
    code: '05 / FOLIA & GRIMAC',
    title: 'Cầu Nối Paper / Purpur / Folia & Tự Đồng Tồn Tại',
    desc: 'Tối ưu scheduler đa luồng Folia. VelocityA mặc định TẮT và tự động vô hiệu hóa ngay khi phát hiện GrimAC, Polar, Intave, Matrix hoặc Vulcan.',
    explode: 0.42,
    metric: 'SAFE',
  },
];

/**
 * Chapter 3 (NATIVE RUST CORE): Isometric CSS 3D 5-Layer Glass Stack with
 * Explode slider (0% -> 100%), masked headline reveal, and scroll parallax.
 */
export const ChapterNativeBlade: React.FC<ChapterNativeBladeProps> = ({
  onOpenSpecs,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [explode, setExplode] = useState(1.0);
  const active = BLADE_STEPS[step] ?? BLADE_STEPS[0];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const stageY = useTransform(scrollYProgress, [0, 1], [20, -20]);

  const handleStep = (idx: number) => {
    playTabSelect();
    setStep(idx);
    setExplode(BLADE_STEPS[idx].explode);
  };

  return (
    <section
      id="native"
      ref={sectionRef}
      className="relative scroll-mt-16 bg-[#111114] text-[#FAFAFA] border-b border-white/[0.08] py-10 sm:py-12 overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
          <div>
            <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#C86D2D]">
              03 / NATIVE RUST CORE
            </div>
            <MaskedHeadline className="mt-1.5 font-arch text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.035em] leading-[1.08]">
              Giải Phẫu Lõi Native 5 Tầng
            </MaskedHeadline>
          </div>
          <div className="shrink-0">
            <DotMatrixText
              text={active.metric}
              dotSize={3.0}
              gap={1.1}
              color="#FAFAFA"
              dimColor="rgba(250,250,250,0.09)"
              glow={false}
            />
          </div>
        </div>

        <motion.div style={{ y: stageY }}>
          <SpotlightCard className="rounded-3xl">
            <div className="relative w-full min-h-[360px] h-[360px] sm:min-h-[420px] sm:h-[420px] lg:min-h-[448px] lg:h-[448px] bg-[#0B0B0E]">
              <div className="absolute top-3.5 left-5 z-10 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.2em] text-[#A1A1AA] pointer-events-none">
                {active.code}
              </div>
              <div className="absolute top-3.5 right-5 z-10 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.18em] text-[#C86D2D] pointer-events-none">
                EXPLODE {Math.round(explode * 100)}%
              </div>

              <NativeStack3D explode={explode} focusStep={step} />
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Explode Slider & `layoutId` Step Tabs Strictly Below Stage */}
        <div className="mt-4 rounded-2xl border border-white/[0.1] bg-[#09090B] p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
            <label
              htmlFor="blade-explode-slider"
              className="font-mono text-xs uppercase tracking-[0.16em] text-[#A1A1AA] shrink-0"
            >
              Độ Tách Lớp / Explode
            </label>
            <div className="flex items-center gap-4 flex-1 max-w-xl">
              <span className="font-mono text-[10px] text-[#52525B]">0%</span>
              <input
                id="blade-explode-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(explode * 100)}
                onChange={(e) => setExplode(Number(e.target.value) / 100)}
                className="vniac-slider flex-1"
              />
              <span className="font-mono text-[11px] font-semibold text-[#FAFAFA] w-10 text-right">
                {Math.round(explode * 100)}%
              </span>
            </div>
          </div>

          <div className="relative">
            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-1 pr-10 no-scrollbar border-b border-white/[0.08]"
              role="tablist"
              aria-label="Native stack layers"
            >
              {BLADE_STEPS.map((s, idx) => {
                const isSelected = step === idx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleStep(idx)}
                    className={`relative shrink-0 px-4 py-2.5 font-mono text-[11px] transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'text-[#FAFAFA] font-semibold'
                        : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="native-stack-tab"
                        transition={TACTILE_SPRING}
                        className="absolute inset-x-1 bottom-0 h-[2px] bg-[#C86D2D]"
                      />
                    )}
                    {s.tab}
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none sm:hidden absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#09090B] to-transparent"
            />
          </div>

          <div className="pt-2 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: EXPO_OUT }}
                className="max-w-2xl"
              >
                <h3 className="text-lg sm:text-xl font-bold text-[#FAFAFA]">
                  {active.title.split('#![no_std]').map((part, idx, arr) => (
                    <React.Fragment key={idx}>
                      {part}
                      {idx < arr.length - 1 && (
                        <span className="whitespace-nowrap">#![no_std]</span>
                      )}
                    </React.Fragment>
                  ))}
                </h3>
                <p className="mt-1 text-sm text-[#A1A1AA] leading-relaxed">
                  {active.desc.split('#![no_std]').map((part, idx, arr) => (
                    <React.Fragment key={idx}>
                      {part}
                      {idx < arr.length - 1 && (
                        <span className="whitespace-nowrap font-mono text-[#FAFAFA]">
                          #![no_std]
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </p>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => {
                playUiTick();
                onOpenSpecs('native');
              }}
              className="btn-hairline shrink-0 self-start lg:self-auto rounded-full px-5 py-2.5 text-xs font-medium"
            >
              Xem Thông Số Native
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NativeBlade3D } from '../three/NativeBlade3D';
import { DotMatrixText } from './DotMatrixText';
import { useSectionVisible } from './useSectionVisible';
import {
  WebGLErrorBoundary,
  WebGLFallback,
  isWebGLAvailable,
} from './WebGLFallback';
import { playTabSelect, playUiTick } from '../utils/soundEngine';
import type { SpecsTab } from './SpecsModal';

interface ChapterNativeBladeProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

const BLADE_STEPS = [
  {
    id: 'arch',
    tab: 'Kiến Trúc 5 Tầng',
    code: '01 / ARCHITECTURE',
    title: 'Mô-Đun Tăng Tốc 1U — 5 Lớp Phần Cứng',
    desc: 'Vỏ nhôm anodized Obsidian, tản nhiệt Cut-Copper kèm quạt kép, PCB mạch vàng mang die silicon RUST #![no_std], lớp quang học PacketEvents 3-OS và backplate Netherite chân PCIe vàng.',
    explode: 1.0,
    metric: '5 LAYERS',
  },
  {
    id: 'rust',
    tab: 'Lõi Rust #![no_std]',
    code: '02 / SILICON CORE',
    title: 'Lõi Native Rust #![no_std] — Chỉ 80.2 KB',
    desc: 'Thuật toán thống kê SPRT và ngữ cảnh combat 64-tick chạy trực tiếp trên mã máy với Zero-GC hot path — không sinh rác bộ nhớ, giữ vững 20 TPS khi PvP đông.',
    explode: 0.65,
    metric: '80.2KB',
  },
  {
    id: 'os',
    tab: '3 Hệ Điều Hành / 1 File JAR',
    code: '03 / MULTI-OS AUTO-LOAD',
    title: 'Linux x64, ARM64 & Windows x64 Trong 1 JAR',
    desc: 'Không cần cài Rust hay biên dịch thủ công. Chỉ cần thả 1 file .jar vào plugins/, bộ nạp tự chọn đúng binary (.so / .dll) theo OS và kiến trúc VPS.',
    explode: 0.82,
    metric: '3 OS',
  },
  {
    id: 'obf',
    tab: 'Layer 7 OBF & RegisterNatives',
    code: '04 / BINARY HARDENING',
    title: 'Khóa Chặt Mã Máy Với RegisterNatives & L7 OBF',
    desc: 'Ánh xạ JNI hoàn toàn qua RegisterNatives, lược bỏ symbol khỏi file binary, bảo vệ chống can thiệp (anti-tamper) và không để lộ đường fallback sang Java.',
    explode: 0.35,
    metric: 'L7 OBF',
  },
  {
    id: 'coexist',
    tab: 'Tương Thích GrimAC / Polar',
    code: '05 / COEXISTENCE',
    title: 'Tự Đồng Tồn Tại Cùng Anti-Cheat Di Chuyển',
    desc: 'VNIAC chuyên biệt 100% cho Combat. VelocityA mặc định TẮT và tự động vô hiệu hóa ngay khi phát hiện GrimAC, Polar, Intave, Matrix hoặc Vulcan.',
    explode: 0.15,
    metric: 'SAFE',
  },
];

/**
 * Chapter 3: Aerospace 1U Server Accelerator Blade Teardown
 * with BOTH interactive Explode slider (0%..100%) and 5 architectural highlight step tabs.
 */
export const ChapterNativeBlade: React.FC<ChapterNativeBladeProps> = ({
  onOpenSpecs,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useSectionVisible(sectionRef, '260px 0px', false);
  const webglOk = useMemo(() => isWebGLAvailable(), []);
  const [step, setStep] = useState(0);
  const [explode, setExplode] = useState(1.0);
  const active = BLADE_STEPS[step] ?? BLADE_STEPS[0];

  const handleStep = (idx: number) => {
    playTabSelect();
    setStep(idx);
    setExplode(BLADE_STEPS[idx].explode);
  };

  return (
    <section
      id="native"
      ref={sectionRef}
      className="relative scroll-mt-16 bg-[#09090B] text-[#F4F2ED] border-b border-white/[0.08] py-20 sm:py-24 overflow-x-clip"
      style={{
        background:
          'radial-gradient(ellipse 65% 60% at 50% 44%, rgba(200, 109, 45, 0.14) 0%, #0D0D11 54%, #09090B 100%)',
      }}
    >
      <div className="absolute inset-0 anodized-grain" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#C86D2D]">
              03 / 1U SERVER ACCELERATOR BLADE
            </div>
            <h2 className="mt-2 font-arch text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em]">
              Giải Phẫu Lõi Native 5 Tầng
            </h2>
          </div>
          <div className="shrink-0">
            <DotMatrixText
              text={active.metric}
              dotSize={3.2}
              gap={1.2}
              color="#F4F2ED"
              dimColor="rgba(244,242,237,0.08)"
              glow={false}
            />
          </div>
        </div>

        {/* Dedicated Unobstructed 3D Blade Stage */}
        <div className="relative w-full h-[330px] sm:h-[450px] lg:h-[540px] rounded-3xl border border-white/[0.08] bg-[#0B0B0F] overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.62)]">
          <div className="absolute top-4 left-5 z-10 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4F2ED]/45 pointer-events-none">
            {active.code}
          </div>
          <div className="absolute top-4 right-5 z-10 font-mono text-[10px] uppercase tracking-[0.18em] text-[#C86D2D] pointer-events-none">
            EXPLODE {Math.round(explode * 100)}%
          </div>

          {webglOk && isVisible ? (
            <WebGLErrorBoundary
              fallback={
                <WebGLFallback
                  variant="native"
                  label="1U ACCELERATOR BLADE"
                  readout="80.2KB"
                />
              }
            >
              <NativeBlade3D
                active={isVisible}
                explode={explode}
                focusStep={step}
              />
            </WebGLErrorBoundary>
          ) : (
            <WebGLFallback
              variant="native"
              label="1U ACCELERATOR BLADE"
              readout="80.2KB"
            />
          )}
        </div>

        {/* Tactile Explode Range Slider + Step Tabs Strictly Below Stage */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-[#111115] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
            <label
              htmlFor="blade-explode-slider"
              className="font-mono text-xs uppercase tracking-[0.16em] text-[#F4F2ED]/75 shrink-0"
            >
              Độ Tách Lớp / Explode
            </label>
            <div className="flex items-center gap-4 flex-1 max-w-xl">
              <span className="font-mono text-[10px] text-[#F4F2ED]/45">0%</span>
              <input
                id="blade-explode-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(explode * 100)}
                onChange={(e) => setExplode(Number(e.target.value) / 100)}
                className="vniac-slider flex-1"
              />
              <span className="font-mono text-[11px] font-semibold text-[#F4F2ED] w-10 text-right">
                {Math.round(explode * 100)}%
              </span>
            </div>
          </div>

          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
            role="tablist"
            aria-label="Native blade teardown steps"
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
                  className={`shrink-0 rounded-full px-4 py-2 border font-mono text-[11px] transition-all whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#C86D2D] border-[#C86D2D] text-[#09090B] font-semibold'
                      : 'bg-[#0B0B0F] border-white/15 text-[#F4F2ED]/68 hover:border-white/40 hover:text-[#F4F2ED]'
                  }`}
                >
                  {s.tab}
                </button>
              );
            })}
          </div>

          <div className="pt-2 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="max-w-2xl"
              >
                <h3 className="text-lg sm:text-xl font-bold text-[#F4F2ED]">
                  {active.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#F4F2ED]/68 leading-relaxed">
                  {active.desc}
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

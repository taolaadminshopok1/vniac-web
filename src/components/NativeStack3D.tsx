import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TACTILE_SPRING } from '../utils/motion';

interface NativeStack3DProps {
  explode: number; // 0..1
  focusStep: number; // 0..4
}

/** Precision SVG spinning turbine fan used in Layer 2 Cut-Copper vapor heatsink */
const VectorFan: React.FC = () => (
  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full border border-white/25 bg-[#09090B]/90 flex items-center justify-center shadow-inner">
    <svg viewBox="0 0 80 80" className="w-[88%] h-[88%] fan-spin" fill="none">
      {Array.from({ length: 9 }).map((_, i) => (
        <g key={i} transform={`rotate(${i * 40} 40 40)`}>
          <path d="M40 36 C46 22, 54 14, 48 8 C41 8, 36 20, 38 36 Z" fill="#94A3B8" />
        </g>
      ))}
    </svg>
    <span className="absolute w-4 h-4 rounded-full bg-[#DC2626] border border-[#FAFAFA]/70 shadow-[0_0_12px_#DC2626]" />
  </div>
);

const LAYER_CALLOUTS = [
  { code: 'L1', name: 'ANODIZED SHROUD', spec: 'Obsidian airflow louvers', side: 'left', match: [0, 4] },
  { code: 'L2', name: 'CUT-COPPER VAPOR', spec: 'Dual 9-blade turbine fans', side: 'left', match: [0] },
  { code: 'L3', name: 'RUST #![no_std] PCB', spec: '80.2 KB JNI silicon die', side: 'right', match: [0, 1, 4] },
  { code: 'L4', name: 'OPTICAL 3-OS BUS', spec: 'Linux x64 / ARM64 / Win x64', side: 'right', match: [0, 2] },
  { code: 'L5', name: 'NETHERITE PLATE', spec: 'Layer 7 OBF • PCIe edge', side: 'right', match: [0, 3] },
] as const;

/**
 * Layered CSS 3D Perspective (`preserve-3d`) 5-layer 1U Server Accelerator Card.
 * Razor-sharp vector schematics + true GPU translateZ explosion — zero primitive Three.js sculpting.
 */
export const NativeStack3D: React.FC<NativeStack3DProps> = ({
  explode,
  focusStep,
}) => {
  const [isDesktop, setIsDesktop] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth >= 640 : true),
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const spread = (isDesktop ? 56 : 36) * explode; // px separation per layer along Z axis
  const isOverview = focusStep === 0;

  const opacityFor = (layerIdx: number) => {
    if (isOverview) return 1;
    if (focusStep === 1) return layerIdx === 2 ? 1 : layerIdx < 2 ? 0.14 : 0.42;
    if (focusStep === 2) return layerIdx === 3 ? 1 : 0.25;
    if (focusStep === 3) return layerIdx === 4 ? 1 : 0.22;
    return layerIdx === 0 || layerIdx === 2 ? 1 : 0.45;
  };

  const leftCallouts = LAYER_CALLOUTS.filter((c) => c.side === 'left');
  const rightCallouts = LAYER_CALLOUTS.filter((c) => c.side === 'right');

  return (
    <div className="scene-3d relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Subtle architectural crosshairs behind isometric stack */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      {/* Desktop-only architectural side blueprint callouts */}
      <div className="hidden lg:flex flex-col gap-5 absolute left-7 top-1/2 -translate-y-1/2 z-10 pointer-events-none max-w-[205px]">
        {leftCallouts.map((c) => {
          const active = (c.match as readonly number[]).includes(focusStep);
          return (
            <div
              key={c.code}
              className={`border-l-2 pl-3 transition-opacity duration-300 ${
                active ? 'border-[#C86D2D] opacity-100' : 'border-white/15 opacity-35'
              }`}
            >
              <div className="font-mono text-[10px] tracking-[0.16em] text-[#FAFAFA] font-semibold">
                {c.code} / {c.name}
              </div>
              <div className="font-mono text-[9.5px] text-[#A1A1AA] mt-0.5">{c.spec}</div>
            </div>
          );
        })}
      </div>

      <div className="hidden lg:flex flex-col gap-5 absolute right-7 top-1/2 -translate-y-1/2 z-10 pointer-events-none max-w-[215px] text-right">
        {rightCallouts.map((c) => {
          const active = (c.match as readonly number[]).includes(focusStep);
          return (
            <div
              key={c.code}
              className={`border-r-2 pr-3 transition-opacity duration-300 ${
                active ? 'border-[#DC2626] opacity-100' : 'border-white/15 opacity-35'
              }`}
            >
              <div className="font-mono text-[10px] tracking-[0.16em] text-[#FAFAFA] font-semibold">
                {c.code} / {c.name}
              </div>
              <div className="font-mono text-[9.5px] text-[#A1A1AA] mt-0.5">{c.spec}</div>
            </div>
          );
        })}
      </div>

      <motion.div
        animate={{
          rotateX: focusStep === 1 ? 36 : focusStep === 3 ? 44 : 49,
          rotateZ: focusStep === 2 ? -24 : focusStep === 3 ? -38 : -28,
          scale: explode > 0.7 ? (isDesktop ? 0.84 : 0.88) : 0.94,
        }}
        transition={TACTILE_SPRING}
        className="preserve-3d relative w-[280px] h-[142px] sm:w-[410px] sm:h-[204px] lg:w-[460px] lg:h-[228px]"
      >
        {/* LAYER 5: Brushed Netherite Backplate + Gold PCIe Edge Fingers */}
        <motion.div
          animate={{
            transform: `translateZ(${-2 * spread}px)`,
            opacity: opacityFor(4),
          }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 rounded-2xl border border-white/20 bg-gradient-to-br from-[#272A34] via-[#1C1F26] to-[#121318] shadow-[0_36px_80px_rgba(0,0,0,0.85)] p-5 flex flex-col justify-between"
        >
          <div className="flex justify-between items-center font-mono text-[9px] sm:text-[10px] tracking-[0.18em] text-[#A1A1AA]">
            <span>L5 / BACKPLATE</span>
            <span className="text-[#EF4444]">LAYER 7 OBF</span>
          </div>
          <div className="text-center font-mono text-[10px] sm:text-xs font-semibold tracking-[0.2em] text-[#FAFAFA]">
            VNIAC v2.2.0 • REGISTERNATIVES
          </div>
          {/* Gold PCIe edge connector fingers */}
          <div className="absolute -bottom-2.5 left-10 right-16 flex gap-1">
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={i}
                className="flex-1 h-2.5 rounded-b-[2px] bg-gradient-to-b from-[#E5BE6C] to-[#9A7426] border-x border-black/30"
              />
            ))}
          </div>
        </motion.div>

        {/* LAYER 4: Smoked-Glass PacketEvents Optical Layer */}
        <motion.div
          animate={{
            transform: `translateZ(${-1 * spread}px)`,
            opacity: opacityFor(3),
          }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 rounded-2xl border border-white/20 bg-[#0D1321]/72 backdrop-blur-md p-5 flex flex-col justify-between overflow-hidden"
        >
          <div className="flex justify-between items-center font-mono text-[9px] sm:text-[10px] tracking-[0.18em] text-[#93C5FD]">
            <span>L4 / OPTICAL BUS</span>
            <span>PACKETEVENTS</span>
          </div>
          <div className="space-y-2">
            {[0, 1, 2].map((lane) => (
              <div key={lane} className="relative h-[2px] bg-white/10 overflow-hidden">
                <motion.span
                  animate={{ x: ['-40%', '220%'] }}
                  transition={{
                    duration: 1.8 + lane * 0.4,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#EF4444] to-transparent"
                />
              </div>
            ))}
          </div>
          <div className="font-mono text-[9px] sm:text-[10px] tracking-[0.12em] text-[#FAFAFA]/85 flex justify-between">
            <span>LINUX x64</span>
            <span>LINUX ARM64</span>
            <span>WINDOWS x64</span>
          </div>
        </motion.div>

        {/* LAYER 3: Gold-on-Black Main PCB + Mirror `RUST #![no_std]` Silicon Die */}
        <motion.div
          animate={{
            transform: 'translateZ(0px)',
            opacity: opacityFor(2),
          }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 rounded-2xl border border-[#D9AE56]/55 bg-[#0A0B0E] p-4 flex items-center justify-center overflow-hidden shadow-[0_0_40px_rgba(220,38,38,0.12)]"
        >
          {/* SVG differential gold/crimson circuit traces */}
          <svg
            viewBox="0 0 480 238"
            className="absolute inset-0 w-full h-full opacity-75"
            fill="none"
          >
            {[50, 74, 98, 140, 164, 188].map((y, idx) => (
              <g key={y}>
                <path
                  d={`M18 ${y} H120 L156 ${idx < 3 ? y + 18 : y - 18} H190`}
                  stroke={idx % 2 === 0 ? '#D9AE56' : '#DC2626'}
                  strokeWidth="1.6"
                />
                <path
                  d={`M462 ${y} H360 L324 ${idx < 3 ? y + 18 : y - 18} H290`}
                  stroke={idx % 2 === 0 ? '#D9AE56' : '#DC2626'}
                  strokeWidth="1.6"
                />
              </g>
            ))}
          </svg>
          {/* Raised mirror-chrome Silicon Die Package */}
          <div className="relative z-10 w-[132px] h-[86px] sm:w-[168px] sm:h-[108px] rounded-xl border-2 border-[#DC2626] bg-gradient-to-br from-[#F8FAFC] via-[#CBD5E1] to-[#64748B] text-[#09090B] flex flex-col items-center justify-center shadow-[0_12px_30px_rgba(0,0,0,0.65)]">
            <span className="font-mono text-[10px] sm:text-xs font-extrabold tracking-tight">
              RUST #![no_std]
            </span>
            <span className="font-mono text-[9px] sm:text-[11px] font-bold text-[#DC2626] mt-0.5">
              JNI • 80.2 KB
            </span>
            <span className="font-mono text-[8px] text-[#334155] mt-1 tracking-wider">
              64-TICK • 0 GC
            </span>
          </div>
          <span className="absolute top-3 left-4 font-mono text-[9px] tracking-[0.16em] text-[#D9AE56]">
            L3 / MAIN PCB
          </span>
        </motion.div>

        {/* LAYER 2: Cut-Copper Vapor Heatsink + Dual Spinning Vector Fans */}
        <motion.div
          animate={{
            transform: `translateZ(${1 * spread}px)`,
            opacity: opacityFor(1),
          }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 rounded-2xl border border-[#FDBA74]/45 bg-gradient-to-br from-[#D97E3C] via-[#B4532A] to-[#7C2D12] p-4 flex items-center justify-around shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden"
        >
          {/* Extruded horizontal copper cooling fins */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, transparent 0px, transparent 8px, #09090B 9px, #09090B 11px)',
            }}
          />
          <span className="absolute top-2.5 left-4 font-mono text-[9px] tracking-[0.16em] text-[#FFF5E6] z-10">
            L2 / CUT-COPPER VAPOR
          </span>
          <div className="relative z-10 flex items-center justify-around w-full pt-2">
            <VectorFan />
            <VectorFan />
          </div>
        </motion.div>

        {/* LAYER 1: Machined Obsidian Top Shroud */}
        <motion.div
          animate={{
            transform: `translateZ(${2 * spread}px)`,
            opacity: opacityFor(0),
          }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 rounded-2xl border border-white/25 bg-gradient-to-br from-[#1B1B21] via-[#111114] to-[#09090B] p-5 flex items-center justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_28px_70px_rgba(0,0,0,0.72)]"
        >
          <div className="flex flex-col justify-between h-full">
            <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.18em] text-[#A1A1AA]">
              L1 / ANODIZED SHROUD
            </span>
            <div>
              <div className="font-arch text-lg sm:text-2xl font-bold tracking-tight text-[#FAFAFA]">
                VNIAC
              </div>
              <div className="h-[2px] w-12 bg-[#DC2626] mt-1" />
            </div>
            <span className="font-mono text-[9px] tracking-[0.14em] text-[#FAFAFA]/60">
              1U ACCELERATOR • v2.2.0
            </span>
          </div>

          {/* Precision angled louver slats */}
          <div className="w-[46%] h-full flex flex-col justify-center gap-1.5 sm:gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="h-2 sm:h-2.5 rounded-sm bg-[#09090B] border-b border-white/15"
              />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

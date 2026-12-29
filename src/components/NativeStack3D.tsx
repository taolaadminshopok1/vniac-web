import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TACTILE_SPRING } from '../utils/motion';

interface NativeStack3DProps {
  explode: number; // 0..1
  focusStep: number; // 0..4
}

const LAYER_CALLOUTS = [
  { code: 'L1', name: 'PAPER / PURPUR / FOLIA', spec: 'Java 21+ Bridge & Scheduler', side: 'left', match: [0, 4] },
  { code: 'L2', name: 'PACKETEVENTS BUS', spec: 'Zero-GC 64-Tick Ring', side: 'left', match: [0] },
  { code: 'L3', name: 'RUST #![no_std] DIE', spec: 'JNI • 80.2 KB • SPRT Core', side: 'right', match: [0, 1] },
  { code: 'L4', name: 'L7 OBF SHIELD', spec: 'RegisterNatives • Anti-Tamper', side: 'right', match: [0, 3] },
  { code: 'L5', name: '3-OS NATIVE LOADER', spec: 'Linux x64 / ARM64 • Win x64', side: 'right', match: [0, 2] },
] as const;

/**
 * Razor-sharp Isometric CSS 3D 5-Layer Architectural Glass Stack
 * (`preserve-3d`, `rotateX(55deg) rotateZ(-45deg)`) with obsidian/copper/silicon glass layers.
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

  const spread = (isDesktop ? 50 : 30) * explode;
  const isOverview = focusStep === 0;

  const opacityFor = (layerIdx: number) => {
    if (isOverview) return 1;
    // focusStep: 1=Rust Die(L3), 2=3-OS Loader(L5), 3=L7 OBF(L4), 4=Bridge(L1)+Die(L3)
    if (focusStep === 1) return layerIdx === 2 ? 1 : 0.2;
    if (focusStep === 2) return layerIdx === 4 ? 1 : 0.22;
    if (focusStep === 3) return layerIdx === 3 ? 1 : 0.2;
    return layerIdx === 0 || layerIdx === 2 ? 1 : 0.34;
  };

  const leftCallouts = LAYER_CALLOUTS.filter((c) => c.side === 'left');
  const rightCallouts = LAYER_CALLOUTS.filter((c) => c.side === 'right');

  return (
    <div className="scene-3d relative w-full h-full flex items-center justify-center overflow-hidden p-4 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.032) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.032) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Desktop-only architectural side blueprint callouts */}
      <div className="hidden lg:flex flex-col gap-5 absolute left-7 top-1/2 -translate-y-1/2 z-10 pointer-events-none max-w-[235px]">
        {leftCallouts.map((c) => {
          const active = (c.match as readonly number[]).includes(focusStep);
          return (
            <div
              key={c.code}
              className={`border-l-2 pl-3 transition-opacity duration-300 ${
                active ? 'border-[#10B981] opacity-100' : 'border-white/15 opacity-35'
              }`}
            >
              <div className="font-mono text-[10px] tracking-[0.14em] text-[#FAFAFA] font-semibold whitespace-nowrap">
                {c.code} / {c.name}
              </div>
              <div className="font-mono text-[9.5px] text-[#A1A1AA] mt-0.5">{c.spec}</div>
            </div>
          );
        })}
      </div>

      <div className="hidden lg:flex flex-col gap-5 absolute right-7 top-1/2 -translate-y-1/2 z-10 pointer-events-none max-w-[240px] text-right">
        {rightCallouts.map((c) => {
          const active = (c.match as readonly number[]).includes(focusStep);
          return (
            <div
              key={c.code}
              className={`border-r-2 pr-3 transition-opacity duration-300 ${
                active ? 'border-[#DC2626] opacity-100' : 'border-white/15 opacity-35'
              }`}
            >
              <div className="font-mono text-[10px] tracking-[0.14em] text-[#FAFAFA] font-semibold whitespace-nowrap">
                {c.code} / {c.name}
              </div>
              <div className="font-mono text-[9.5px] text-[#A1A1AA] mt-0.5">{c.spec}</div>
            </div>
          );
        })}
      </div>

      <motion.div
        animate={{
          rotateX: 55,
          rotateZ: -45,
          scale: explode > 0.7 ? (isDesktop ? 0.78 : 0.64) : isDesktop ? 0.88 : 0.74,
        }}
        transition={TACTILE_SPRING}
        className="preserve-3d relative w-[240px] h-[160px] sm:w-[320px] sm:h-[214px] lg:w-[356px] lg:h-[238px]"
      >
        {/* LAYER 5 (Base): 3-OS Native Loader (Linux x64 / ARM64, Win x64) */}
        <motion.div
          animate={{
            transform: `translateZ(${-2 * spread}px)`,
            opacity: opacityFor(4),
          }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 rounded-2xl border border-[#D9AE56]/45 bg-[#121318]/92 backdrop-blur-md shadow-[0_38px_80px_rgba(0,0,0,0.86)] p-4 flex flex-col justify-between"
        >
          <div className="flex justify-between font-mono text-[9px] sm:text-[10px] tracking-[0.14em] text-[#D9AE56]">
            <span>L5 / 3-OS LOADER</span>
            <span>1 JAR</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 font-mono text-[8px] sm:text-[9px] text-center">
            {['LINUX x64', 'ARM64', 'WIN x64'].map((os) => (
              <div
                key={os}
                className="py-1.5 rounded border border-white/15 bg-white/[0.04] text-[#FAFAFA] font-semibold"
              >
                {os}
              </div>
            ))}
          </div>
          <div className="absolute -bottom-2 left-6 right-6 flex gap-1">
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className="flex-1 h-2 rounded-b-[2px] bg-gradient-to-b from-[#E5BE6C] to-[#9A7426]"
              />
            ))}
          </div>
        </motion.div>

        {/* LAYER 4: Layer 7 OBF & RegisterNatives Shield */}
        <motion.div
          animate={{
            transform: `translateZ(${-1 * spread}px)`,
            opacity: opacityFor(3),
          }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 rounded-2xl border border-[#EF4444]/55 bg-[#1F0B0E]/72 backdrop-blur-md p-4 flex flex-col justify-between overflow-hidden"
        >
          <div className="flex justify-between font-mono text-[9px] sm:text-[10px] tracking-[0.14em] text-[#EF4444]">
            <span>L4 / L7 OBF SHIELD</span>
            <span>STRIPPED</span>
          </div>
          <div className="font-mono text-[9px] sm:text-[11px] font-bold tracking-[0.14em] text-[#FAFAFA] text-center border border-[#DC2626]/50 bg-[#DC2626]/12 rounded-lg py-2">
            REGISTERNATIVES ONLY
          </div>
          <div className="font-mono text-[8px] sm:text-[9px] tracking-[0.1em] text-[#FCA5A5] text-center">
            ANTI-TAMPER • ZERO JAVA FALLBACK
          </div>
        </motion.div>

        {/* LAYER 3 (Center Silicon Die): Rust #![no_std] JNI Die (80.2 KB) */}
        <motion.div
          animate={{
            transform: 'translateZ(0px)',
            opacity: opacityFor(2),
          }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 rounded-2xl border border-[#FDBA74]/60 bg-gradient-to-br from-[#C86D2D]/82 via-[#7C2D12]/86 to-[#1A0E0A]/92 backdrop-blur-md p-4 flex items-center justify-center overflow-hidden shadow-[0_0_44px_rgba(200,109,45,0.28)]"
        >
          <svg viewBox="0 0 356 238" className="absolute inset-0 w-full h-full opacity-55" fill="none">
            {[46, 82, 119, 156, 192].map((y, idx) => (
              <g key={y}>
                <path
                  d={`M14 ${y} H96 L118 ${idx % 2 === 0 ? y + 10 : y - 10} H140`}
                  stroke="#FDE68A"
                  strokeWidth="1.5"
                />
                <path
                  d={`M342 ${y} H260 L238 ${idx % 2 === 0 ? y + 10 : y - 10} H216`}
                  stroke="#FDE68A"
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </svg>
          <div className="relative z-10 px-5 py-3.5 rounded-xl border-2 border-[#FAFAFA] bg-gradient-to-br from-[#F8FAFC] via-[#CBD5E1] to-[#64748B] text-[#09090B] text-center shadow-[0_14px_30px_rgba(0,0,0,0.65)]">
            <div className="font-mono text-[10px] sm:text-xs font-extrabold tracking-tight">
              RUST #![no_std]
            </div>
            <div className="font-mono text-[9px] sm:text-[11px] font-bold text-[#DC2626] mt-0.5">
              JNI • 80.2 KB
            </div>
          </div>
          <span className="absolute top-3 left-3.5 font-mono text-[8.5px] sm:text-[9px] tracking-[0.14em] text-[#FFF5E6]">
            L3 / SILICON DIE
          </span>
        </motion.div>

        {/* LAYER 2: PacketEvents Zero-GC Bus */}
        <motion.div
          animate={{
            transform: `translateZ(${1 * spread}px)`,
            opacity: opacityFor(1),
          }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 rounded-2xl border border-[#60A5FA]/45 bg-[#0A1628]/72 backdrop-blur-md p-4 flex flex-col justify-between overflow-hidden"
        >
          <div className="flex justify-between font-mono text-[9px] sm:text-[10px] tracking-[0.14em] text-[#93C5FD]">
            <span>L2 / PACKETEVENTS</span>
            <span>ZERO-GC</span>
          </div>
          <div className="space-y-2.5">
            {[0, 1, 2].map((lane) => (
              <div key={lane} className="relative h-[2px] bg-white/15 overflow-hidden">
                <motion.span
                  animate={{ x: ['-40%', '220%'] }}
                  transition={{
                    duration: 1.7 + lane * 0.35,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#60A5FA] to-transparent"
                />
              </div>
            ))}
          </div>
          <div className="font-mono text-[8px] sm:text-[9px] tracking-[0.12em] text-[#BFDBFE] text-center">
            64-TICK RING BUFFER • TRANSACTION SYNC
          </div>
        </motion.div>

        {/* LAYER 1 (Top Glass): Paper / Purpur / Folia Bridge */}
        <motion.div
          animate={{
            transform: `translateZ(${2 * spread}px)`,
            opacity: opacityFor(0),
          }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 rounded-2xl border border-white/30 bg-[#121216]/76 backdrop-blur-md p-4 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_26px_70px_rgba(0,0,0,0.72)]"
        >
          <div className="flex justify-between font-mono text-[9px] sm:text-[10px] tracking-[0.14em] text-[#10B981]">
            <span>L1 / SERVER BRIDGE</span>
            <span>JAVA 21+</span>
          </div>
          <div className="text-center">
            <div className="font-arch text-base sm:text-xl font-bold tracking-tight text-[#FAFAFA]">
              Paper • Purpur • Folia
            </div>
            <div className="h-[2px] w-14 bg-[#DC2626] mx-auto mt-1.5" />
          </div>
          <div className="font-mono text-[8px] sm:text-[9px] tracking-[0.14em] text-[#A1A1AA] text-center">
            MC 1.20–1.21.11+ • COEXISTENCE SAFE
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

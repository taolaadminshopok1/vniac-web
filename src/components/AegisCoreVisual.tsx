import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { EXPO_OUT, TACTILE_SPRING } from '../utils/motion';

interface AegisCoreVisualProps {
  scanned: boolean;
  flagCount: number;
}

/**
 * Precision custom Vector SVG + Layered CSS 3D Perspective (`preserve-3d`) Aegis Beacon Core.
 * Zero amateur Three.js primitive sculpting — razor-sharp at every DPI and viewport size.
 */
export const AegisCoreVisual: React.FC<AegisCoreVisualProps> = ({
  scanned,
  flagCount,
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-16, 16]), {
    stiffness: 180,
    damping: 22,
  });
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [14, -14]), {
    stiffness: 180,
    damping: 22,
  });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = frameRef.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={frameRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="scene-3d relative w-full h-full flex items-center justify-center overflow-hidden"
    >
      {/* Vertical crisp vector Minecraft Beacon Beam shooting upward */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: scanned ? 0.92 : 0.42,
          scaleX: scanned ? 1.45 : 1,
        }}
        transition={{ duration: 0.45, ease: EXPO_OUT }}
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[54%] w-[44px] origin-bottom"
        style={{
          background:
            'linear-gradient(180deg, rgba(220,38,38,0) 0%, rgba(220,38,38,0.42) 48%, rgba(250,250,250,0.88) 100%)',
          filter: 'blur(0.4px)',
        }}
      />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: scanned ? 1 : 0.55 }}
        transition={{ duration: 0.35 }}
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[52%] w-[10px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,245,230,0.92) 100%)',
        }}
      />

      {/* Tilting CSS 3D Multi-Plane Architectural Stack */}
      <motion.div
        style={{ rotateX: rotX, rotateY: rotY }}
        className="preserve-3d relative w-[188px] h-[188px] sm:w-[290px] sm:h-[290px] lg:w-[348px] lg:h-[348px]"
      >
        {/* PLANE 1 (Back Base): Stepped Obsidian/Titanium Beacon Pedestal Plate */}
        <motion.div
          animate={{ translateZ: scanned ? -68 : -32 }}
          transition={TACTILE_SPRING}
          className="absolute inset-4 rounded-2xl border border-white/[0.14] bg-[#111114]/90 shadow-[0_30px_80px_rgba(0,0,0,0.75)] flex items-center justify-center"
        >
          <svg
            viewBox="0 0 240 240"
            className="w-full h-full p-4 opacity-90"
            fill="none"
          >
            {/* Outer stepped pyramid tier outline */}
            <rect
              x="14"
              y="14"
              width="212"
              height="212"
              rx="10"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1.2"
            />
            <rect
              x="36"
              y="36"
              width="168"
              height="168"
              rx="6"
              fill="#18181C"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.2"
            />
            <rect
              x="62"
              y="62"
              width="116"
              height="116"
              rx="4"
              stroke="#DC2626"
              strokeOpacity="0.65"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />
            {/* Corner hex anchor bolts */}
            {[
              [26, 26],
              [214, 26],
              [26, 214],
              [214, 214],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="6" fill="#09090B" stroke="#A1A1AA" strokeWidth="1.2" />
                <circle cx={cx} cy={cy} r="2" fill="#DC2626" />
              </g>
            ))}
          </svg>
        </motion.div>

        {/* PLANE 2 (Mid Glass Chamber): Specular Frosted Glass + 64-Tick Gimbal Dial */}
        <motion.div
          animate={{ translateZ: 0 }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 rounded-3xl border border-white/[0.18] bg-white/[0.025] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_20px_50px_rgba(0,0,0,0.45)] flex items-center justify-center"
        >
          <svg
            viewBox="0 0 360 360"
            className="w-full h-full p-4 sm:p-5 radar-spin"
            fill="none"
            style={{ animationDuration: scanned ? '5.5s' : '18s' }}
          >
            <circle
              cx="180"
              cy="180"
              r="142"
              stroke="rgba(250,250,250,0.16)"
              strokeWidth="1"
            />
            <circle
              cx="180"
              cy="180"
              r="128"
              stroke="rgba(250,250,250,0.22)"
              strokeWidth="1.2"
              strokeDasharray="2 10"
            />
            {/* 64 precision tick marks */}
            {Array.from({ length: 32 }).map((_, i) => {
              const a = (i / 32) * Math.PI * 2;
              const major = i % 4 === 0;
              const r1 = major ? 132 : 138;
              const r2 = 148;
              return (
                <line
                  key={i}
                  x1={180 + Math.cos(a) * r1}
                  y1={180 + Math.sin(a) * r1}
                  x2={180 + Math.cos(a) * r2}
                  y2={180 + Math.sin(a) * r2}
                  stroke={major ? (scanned ? '#EF4444' : '#FAFAFA') : 'rgba(255,255,255,0.32)'}
                  strokeWidth={major ? '2' : '1'}
                />
              );
            })}
            {/* Crimson arc segments */}
            <path
              d="M 180 42 A 138 138 0 0 1 298 110"
              stroke="#DC2626"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 180 318 A 138 138 0 0 1 62 250"
              stroke="#DC2626"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>

        {/* PLANE 3 (Inner Core): Precision Shield-V Crimson Crystal Vector */}
        <motion.div
          animate={{
            translateZ: scanned ? 44 : 24,
            scale: scanned ? 1.06 : 1,
          }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <svg viewBox="0 0 180 180" className="w-[46%] h-[46%] drop-shadow-[0_0_28px_rgba(220,38,38,0.55)]" fill="none">
            {/* Faceted outer Beacon diamond */}
            <polygon
              points="90,14 156,90 90,166 24,90"
              fill={scanned ? 'rgba(220,38,38,0.22)' : 'rgba(220,38,38,0.12)'}
              stroke="#FAFAFA"
              strokeWidth="1.8"
            />
            <polygon
              points="90,34 138,90 90,146 42,90"
              fill="url(#aegis-core-grad)"
              stroke="#EF4444"
              strokeWidth="1.6"
            />
            {/* Shield-V precision notch */}
            <path
              d="M66 72L90 124L114 72"
              stroke="#FAFAFA"
              strokeWidth="6"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <rect x="83" y="64" width="14" height="14" fill="#FAFAFA" />
            <defs>
              <linearGradient id="aegis-core-grad" x1="42" y1="34" x2="138" y2="146" gradientUnits="userSpaceOnUse">
                <stop stopColor="#EF4444" />
                <stop offset="1" stopColor="#7F1212" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>

        {/* PLANE 4 (F3+B Lock-On Wireframe Brackets expanding on SCAN) */}
        <motion.div
          animate={{
            translateZ: scanned ? 62 : 16,
            scale: scanned ? 1.04 : 0.96,
            opacity: scanned ? 1 : 0.65,
          }}
          transition={TACTILE_SPRING}
          className="absolute -inset-1.5 sm:-inset-3 pointer-events-none"
        >
          {/* 4 thin titanium L-brackets */}
          {[
            'top-0 left-0 border-t-2 border-l-2',
            'top-0 right-0 border-t-2 border-r-2',
            'bottom-0 left-0 border-b-2 border-l-2',
            'bottom-0 right-0 border-b-2 border-r-2',
          ].map((cls, i) => (
            <span
              key={i}
              className={`absolute w-6 h-6 sm:w-9 sm:h-9 transition-colors duration-300 ${cls} ${
                scanned ? 'border-[#EF4444]' : 'border-[#FAFAFA]/60'
              }`}
            />
          ))}
          {/* Horizontal crimson F3+B eye-level hairline */}
          {scanned && (
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.32, ease: EXPO_OUT }}
              className="absolute top-[38%] -inset-x-2 h-[1.5px] bg-[#EF4444] shadow-[0_0_12px_#EF4444]"
            />
          )}
        </motion.div>
      </motion.div>

      {/* Bottom crisp telemetry badge strip anchored cleanly below core */}
      <div className="pointer-events-none absolute bottom-3.5 sm:bottom-4 left-4 right-4 sm:left-5 sm:right-5 flex items-center justify-between gap-2 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.18em]">
        <span className="text-[#A1A1AA] whitespace-nowrap">
          {scanned ? (
            <>
              <span className="sm:hidden">F3+B LOCKED</span>
              <span className="hidden sm:inline">F3+B HITBOX: LOCKED</span>
            </>
          ) : (
            <>
              <span className="sm:hidden">GLSL + CSS3D</span>
              <span className="hidden sm:inline">CSS3D + GLSL SHADER FIELD</span>
            </>
          )}
        </span>
        <span
          className={`whitespace-nowrap ${
            scanned ? 'text-[#EF4444] font-semibold' : 'text-[#10B981]'
          }`}
        >
          {scanned ? (
            <>
              <span className="sm:hidden">FLAGS #{String(flagCount).padStart(2, '0')}</span>
              <span className="hidden sm:inline">
                FLAGS #{String(flagCount).padStart(2, '0')} • SPRT 99.4%
              </span>
            </>
          ) : (
            '20.0 TPS • 0 GC'
          )}
        </span>
      </div>
    </div>
  );
};

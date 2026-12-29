import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Crosshair } from 'lucide-react';
import { DotMatrixText } from './DotMatrixText';

interface HeroRadarConsoleProps {
  scanned: boolean;
  flagCount: number;
  onScanToggle: () => void;
}

/** Crisp pixel-art Minecraft fighter sprite matrix */
const FIGHTER_GRID = [
  '..HHHH..',
  '..HEEH..',
  '..HHHH..',
  '.AAAAAA.',
  'SAAAAAAS',
  'SAAAAAAS',
  '..AAAA..',
  '..L..L..',
  '..L..L..',
  '..B..B..',
];

const ATTACKER_PALETTE: Record<string, string> = {
  H: '#7F1D1D', // Netherite-crimson helm
  E: '#FCA5A5', // glowing visor eyes
  A: '#3F3F46', // Netherite armor
  S: '#DC2626', // Crimson pauldrons
  L: '#18181B',
  B: '#DC2626',
};

const TARGET_PALETTE: Record<string, string> = {
  H: '#0E7490', // Diamond-cyan helm
  E: '#CFFAFE',
  A: '#22D3EE', // Diamond chestplate
  S: '#0891B2',
  L: '#1E293B',
  B: '#0E7490',
};

const drawPixelFighter = (
  ctx: CanvasRenderingContext2D,
  palette: Record<string, string>,
  cx: number,
  cy: number,
  px: number,
  facingLeft = false,
) => {
  const rows = FIGHTER_GRID.length;
  const cols = FIGHTER_GRID[0].length;
  const ox = cx - (cols * px) / 2;
  const oy = cy - (rows * px) / 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = FIGHTER_GRID[r][facingLeft ? cols - 1 - c : c];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(ox + c * px), Math.round(oy + r * px), px, px);
    }
  }
};

/** Precision recessed SVG hex bolt placed in the 4 corners of the Obsidian casing */
const HexBolt: React.FC<{ className: string }> = ({ className }) => (
  <svg
    viewBox="0 0 16 16"
    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="7" fill="#09090B" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
    <polygon points="8,3 12.2,5.5 12.2,10.5 8,13 3.8,10.5 3.8,5.5" fill="#27272A" stroke="#52525B" strokeWidth="0.7" />
    <line x1="4.8" y1="8" x2="11.2" y2="8" stroke="#09090B" strokeWidth="1.2" />
  </svg>
);

/** Machined conic-gradient metallic rotary dial knob */
const RotaryDial: React.FC<{ label: string; angle: number; active: boolean }> = ({
  label,
  angle,
  active,
}) => (
  <div className="flex flex-col items-center gap-1 select-none">
    <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#09090B] border border-white/15 p-[2px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.12)]">
      <motion.div
        animate={{ rotate: angle }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="w-full h-full rounded-full flex items-start justify-center pt-[3px] border border-white/25"
        style={{
          background:
            'conic-gradient(from 40deg, #52525B, #1F2026, #71717A, #18181C, #3F3F46, #52525B)',
        }}
      >
        <span
          className={`w-[2.5px] h-2 sm:h-2.5 rounded-full ${
            active ? 'bg-[#EF4444] shadow-[0_0_6px_#EF4444]' : 'bg-[#FAFAFA]'
          }`}
        />
      </motion.div>
    </div>
    <span className="font-mono text-[8px] sm:text-[9px] tracking-[0.16em] text-[#A1A1AA]">
      {label}
    </span>
  </div>
);

/**
 * Tactile Obsidian & Netherite PvP Radar Deck (CSS Hardware + High-DPI 60fps Canvas).
 * Zero Three.js — sculpted metallic bezel, hex bolts, Redstone side vents, recessed glass glare,
 * dual machined rotary knobs, Dot-Matrix readout, and 3D-beveled Crimson mechanical keycap.
 */
export const HeroRadarConsole: React.FC<HeroRadarConsoleProps> = ({
  scanned,
  flagCount,
  onScanToggle,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scannedRef = useRef(scanned);

  useEffect(() => {
    scannedRef.current = scanned;
  }, [scanned]);

  // Subtle CSS 3D cursor tilt
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-6.5, 6.5]), {
    stiffness: 180,
    damping: 22,
  });
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [5.5, -5.5]), {
    stiffness: 180,
    damping: 22,
  });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = wrapRef.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  // High-DPI 60fps Tactical Minecraft PvP Radar Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, parent.clientWidth);
      const h = Math.max(1, parent.clientHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let raf = 0;

    // Glowing Minecraft F3+B 3D wireframe around pixel fighter
    const drawHitbox3D = (
      cx: number,
      cy: number,
      hw: number,
      hh: number,
      depth: number,
      color: string,
      eyeColor: string,
      fillTint: string,
      locked: boolean,
    ) => {
      const dx = depth * 0.62;
      const dy = -depth * 0.44;
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.36;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - hw + dx, cy - hh + dy, hw * 2, hh * 2);
      [
        [cx - hw, cy - hh],
        [cx + hw, cy - hh],
        [cx - hw, cy + hh],
        [cx + hw, cy + hh],
      ].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + dx, py + dy);
        ctx.stroke();
      });

      ctx.globalAlpha = 1;
      ctx.fillStyle = fillTint;
      ctx.fillRect(cx - hw, cy - hh, hw * 2, hh * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = locked ? 1.8 : 1.3;
      ctx.strokeRect(cx - hw, cy - hh, hw * 2, hh * 2);

      // F3+B eye-height bar
      const eyeY = cy - hh * 0.46;
      ctx.strokeStyle = eyeColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - hw, eyeY);
      ctx.lineTo(cx + hw, eyeY);
      ctx.lineTo(cx + hw + dx, eyeY + dy);
      ctx.stroke();
    };

    const render = () => {
      const w = canvas.clientWidth || 520;
      const h = canvas.clientHeight || 280;
      const compact = w < 390;
      const t = reduced ? 0.65 : (performance.now() - start) / 1000;
      const isLocked = scannedRef.current;

      // Deep OLED recess cavity
      ctx.fillStyle = '#07070A';
      ctx.fillRect(0, 0, w, h);

      // Radial radar glow
      const spot = ctx.createRadialGradient(w * 0.5, h * 0.46, 10, w * 0.5, h * 0.46, w * 0.56);
      spot.addColorStop(0, isLocked ? 'rgba(220,38,38,0.2)' : 'rgba(220,38,38,0.08)');
      spot.addColorStop(1, 'rgba(7,7,10,0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);

      // GCD fine grid
      const step = compact ? 22 : 28;
      ctx.strokeStyle = 'rgba(255,255,255,0.042)';
      ctx.lineWidth = 1;
      for (let x = step; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
        ctx.stroke();
      }
      for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
        ctx.stroke();
      }

      // Reserve bottom strip for mini dual red waveform oscilloscopes
      const scopeH = compact ? 40 : 48;
      const radarH = h - scopeH - 4;
      const cx = w * 0.5;
      const cy = radarH * 0.52;
      const maxR = Math.min(w * 0.36, radarH * 0.44);

      // Concentric tactical sweep rings
      [0.42, 0.72, 1.0].forEach((f, idx) => {
        ctx.strokeStyle =
          idx === 2
            ? isLocked
              ? 'rgba(239,68,68,0.42)'
              : 'rgba(255,255,255,0.12)'
            : 'rgba(255,255,255,0.08)';
        ctx.setLineDash(idx === 1 ? [4, 4] : []);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Rotating radar sweep arc
      const sweepA = t * (isLocked ? 2.5 : 1.15);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR, sweepA - 0.54, sweepA);
      ctx.closePath();
      ctx.fillStyle = isLocked ? 'rgba(239,68,68,0.18)' : 'rgba(220,38,38,0.1)';
      ctx.fill();
      ctx.strokeStyle = isLocked ? 'rgba(239,68,68,0.85)' : 'rgba(250,250,250,0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweepA) * maxR, cy + Math.sin(sweepA) * maxR);
      ctx.stroke();
      ctx.restore();

      // Pixel-art Minecraft fighter positions inside the arena
      const figPx = compact ? 4 : 5;
      const hw = compact ? 20 : 25;
      const hh = compact ? 25 : 31;
      const depth = compact ? 12 : 16;

      const ax = cx - maxR * (compact ? 0.8 : 0.92);
      const ay = cy + Math.sin(t * 1.4) * 5;
      const tx = cx + maxR * (isLocked ? 0.58 : 0.72) + Math.sin(t * 0.9) * 6;
      const ty = cy + Math.cos(t * 1.7) * (isLocked ? 4 : 11);

      // Raycast lock line connecting attacker eye to target hitbox
      ctx.strokeStyle = isLocked ? '#EF4444' : 'rgba(34,211,238,0.65)';
      ctx.lineWidth = isLocked ? 2 : 1.3;
      ctx.setLineDash(isLocked ? [] : [4, 4]);
      ctx.beginPath();
      ctx.moveTo(ax + hw * 0.4, ay - hh * 0.46);
      ctx.lineTo(tx - hw * 0.4, ty - hh * 0.46);
      ctx.stroke();
      ctx.setLineDash([]);

      // Attacker (Crimson Netherite Fighter) inside F3+B cube
      drawHitbox3D(ax, ay, hw, hh, depth, '#EF4444', '#FCA5A5', 'rgba(220,38,38,0.1)', isLocked);
      drawPixelFighter(ctx, ATTACKER_PALETTE, ax, ay, figPx, false);

      // Target (Cyan Diamond Fighter) inside F3+B cube
      drawHitbox3D(
        tx,
        ty,
        hw,
        hh,
        depth,
        isLocked ? '#EF4444' : '#22D3EE',
        '#EF4444',
        isLocked ? 'rgba(220,38,38,0.14)' : 'rgba(34,211,238,0.08)',
        isLocked,
      );
      drawPixelFighter(ctx, TARGET_PALETTE, tx, ty, figPx, true);

      // Lock-on corner brackets + SPRT 99.4% FLAG readout when scanning
      if (isLocked) {
        const pulse = (t * 1.3) % 1;
        ctx.strokeStyle = `rgba(239,68,68,${(1 - pulse).toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(tx, ty, 30 + pulse * 26, 0, Math.PI * 2);
        ctx.stroke();

        const br = compact ? 31 : 39;
        const bl = 9;
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 2;
        [
          [tx - br, ty - br, 1, 1],
          [tx + br, ty - br, -1, 1],
          [tx - br, ty + br, 1, -1],
          [tx + br, ty + br, -1, -1],
        ].forEach(([px, py, sx, sy]) => {
          ctx.beginPath();
          ctx.moveTo(px, py + sy * bl);
          ctx.lineTo(px, py);
          ctx.lineTo(px + sx * bl, py);
          ctx.stroke();
        });

        ctx.font = `700 ${compact ? 8.5 : 9.5}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#EF4444';
        ctx.textAlign = 'center';
        ctx.fillText('SPRT 99.4% FLAG', tx, ty - br - 8);
      }

      // Corner HUD Telemetry Readouts
      ctx.font = `600 ${compact ? 8.5 : 9.5}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#A1A1AA';
      ctx.textAlign = 'left';
      ctx.fillText('0.0082° GCD', 12, 16);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#10B981';
      ctx.fillText('0.02ms LATENCY', w - 12, 16);

      // Dual Mini Red Waveform Oscilloscopes (`64T RING LIVE`) at bottom of OLED
      const barTop = radarH + 4;
      ctx.fillStyle = 'rgba(15,15,20,0.92)';
      ctx.fillRect(0, barTop, w, scopeH);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.moveTo(0, barTop + 0.5);
      ctx.lineTo(w, barTop + 0.5);
      ctx.stroke();

      const halfW = w * 0.5 - 16;
      const drawScope = (sx: number, label: string, freq: number) => {
        ctx.strokeStyle = isLocked ? '#EF4444' : 'rgba(220,38,38,0.78)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const mid = barTop + scopeH * 0.62;
        const amp = isLocked ? scopeH * 0.3 : scopeH * 0.16;
        for (let i = 0; i <= 30; i++) {
          const u = i / 30;
          const spike = isLocked && i > 17 && i < 22 ? -amp * 0.95 : 0;
          const py = mid + Math.sin(u * freq + t * (isLocked ? 8.5 : 4.2)) * amp * 0.55 + spike;
          const px = sx + u * halfW;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.font = `600 ${compact ? 7.5 : 8.5}px "JetBrains Mono", monospace`;
        ctx.fillStyle = isLocked ? '#EF4444' : '#71717A';
        ctx.textAlign = 'left';
        ctx.fillText(label, sx, barTop + 11);
      };

      drawScope(12, isLocked ? 'ΔYAW SPIKE • FLAG' : '64T RING LIVE', 14);
      drawScope(w * 0.5 + 4, isLocked ? 'SPRT LLR +4.92' : 'PACKET STREAM OK', 19);

      if (!reduced) raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="scene-3d relative w-full flex items-center justify-center"
    >
      {/* Sculpted Matte Obsidian / Netherite Hardware Bezel */}
      <motion.div
        style={{ rotateX: rotX, rotateY: rotY }}
        className="preserve-3d relative w-full max-w-[660px] rounded-[24px] border border-white/[0.18] bg-gradient-to-b from-[#1A1B21] via-[#141519] to-[#0E0F12] p-3 sm:p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-2px_0_rgba(0,0,0,0.75),0_34px_85px_rgba(0,0,0,0.82)]"
      >
        {/* 4 Tiny Recessed Corner Hex Bolts */}
        <HexBolt className="absolute top-2.5 left-2.5 z-20" />
        <HexBolt className="absolute top-2.5 right-2.5 z-20" />
        <HexBolt className="absolute bottom-2.5 left-2.5 z-20" />
        <HexBolt className="absolute bottom-2.5 right-2.5 z-20" />

        {/* Glowing Crimson Redstone Side-Edge Vents */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:flex flex-col gap-1.5 absolute left-1 top-1/2 -translate-y-1/2"
        >
          {[0, 1, 2, 3].map((v) => (
            <span
              key={v}
              className={`w-[3px] h-5 rounded-full transition-colors duration-300 ${
                scanned
                  ? 'bg-[#EF4444] shadow-[0_0_8px_#EF4444]'
                  : 'bg-[#DC2626]/45'
              }`}
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:flex flex-col gap-1.5 absolute right-1 top-1/2 -translate-y-1/2"
        >
          {[0, 1, 2, 3].map((v) => (
            <span
              key={v}
              className={`w-[3px] h-5 rounded-full transition-colors duration-300 ${
                scanned
                  ? 'bg-[#EF4444] shadow-[0_0_8px_#EF4444]'
                  : 'bg-[#DC2626]/45'
              }`}
            />
          ))}
        </div>

        {/* Engraved Top Bezel Header */}
        <div className="px-5 pb-2.5 flex items-center justify-between font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.16em]">
          <span className="text-[#A1A1AA]">01 / PVP RADAR DECK</span>
          <span className="flex items-center gap-1.5">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                scanned
                  ? 'bg-[#EF4444] shadow-[0_0_8px_#EF4444]'
                  : 'bg-[#10B981]'
              }`}
            />
            <span className={scanned ? 'text-[#EF4444] font-semibold' : 'text-[#10B981]'}>
              {scanned ? `LOCKED • +${flagCount}` : 'ARMED • 60 FPS'}
            </span>
          </span>
        </div>

        {/* Recessed Glass Screen Cavity */}
        <div className="relative rounded-2xl overflow-hidden border border-black/80 ring-1 ring-white/[0.1] bg-[#07070A] shadow-[inset_0_8px_22px_rgba(0,0,0,0.85)]">
          <div className="relative w-full h-[218px] sm:h-[278px] lg:h-[322px]">
            <canvas
              ref={canvasRef}
              className="block w-full h-full"
              aria-label="Live VNIAC Minecraft PvP Radar Deck"
            />
          </div>
          {/* Subtle top-left glass reflection glare */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.02) 28%, transparent 48%)',
            }}
          />
        </div>

        {/* Tactile Lower Hardware Control Strip */}
        <div className="mt-3 sm:mt-3.5 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-white/[0.08] bg-[#0C0D10] shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)] flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: 2 Machined Rotary Dials + Redstone LED Jewel */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <RotaryDial label="SENS" angle={scanned ? 48 : -28} active={scanned} />
            <RotaryDial label="SPRT" angle={scanned ? 72 : -14} active={scanned} />
            <div className="hidden sm:flex flex-col items-center gap-1.5 pl-1">
              <span
                className={`w-3 h-3 rounded-full border border-white/25 transition-all duration-300 ${
                  scanned
                    ? 'bg-[#EF4444] shadow-[0_0_12px_#EF4444,inset_0_1px_2px_rgba(255,255,255,0.65)]'
                    : 'bg-[#7F1D1D] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)]'
                }`}
              />
              <span className="font-mono text-[8px] tracking-[0.14em] text-[#71717A]">LED</span>
            </div>
          </div>

          {/* Center: Recessed Dark Dot-Matrix Counter */}
          <div className="rounded-lg border border-white/[0.09] bg-[#060608] px-2.5 sm:px-3.5 py-2 shadow-[inset_0_2px_8px_rgba(0,0,0,0.95)] flex flex-col items-center justify-center min-w-[74px] sm:min-w-[96px]">
            <DotMatrixText
              text={String(flagCount).padStart(2, '0')}
              dotSize={2.3}
              gap={0.9}
              color={scanned ? '#EF4444' : '#FAFAFA'}
              dimColor="rgba(250,250,250,0.08)"
              glow={scanned}
            />
            <span className="font-mono text-[7.5px] sm:text-[8.5px] tracking-[0.14em] text-[#A1A1AA] mt-1 whitespace-nowrap">
              FLAGS • 0 GC
            </span>
          </div>

          {/* Right: 3D-Beveled Crimson Mechanical Keycap Trigger */}
          <button
            type="button"
            onClick={onScanToggle}
            className={`relative rounded-xl px-3 sm:px-5 py-2.5 sm:py-3 font-mono text-[9.5px] sm:text-[11px] font-bold uppercase tracking-[0.1em] inline-flex items-center gap-1.5 border transition-all whitespace-nowrap select-none cursor-pointer ${
              scanned
                ? 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C] border-[#FCA5A5]/60 text-[#FAFAFA] shadow-[0_3px_0_#7F1212,0_8px_22px_rgba(220,38,38,0.5)] translate-y-[1px]'
                : 'bg-gradient-to-b from-[#DC2626] to-[#991B1B] border-[#FCA5A5]/45 text-[#FAFAFA] shadow-[0_4px_0_#5C0E0E,0_10px_20px_rgba(0,0,0,0.65)] hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_#5C0E0E]'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">{scanned ? 'RESET' : 'QUÉT'}</span>
            <span className="hidden sm:inline">{scanned ? 'RESET LOCK' : 'KÍCH HOẠT QUÉT'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

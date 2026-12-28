import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Crosshair } from 'lucide-react';
import { DotMatrixText } from './DotMatrixText';

interface HeroRadarConsoleProps {
  scanned: boolean;
  flagCount: number;
  onScanToggle: () => void;
}

const PACKET_FEED = [
  { dir: 'C2S', name: 'USE_ENTITY', meta: 'id:42 dist:2.84b', alert: false },
  { dir: 'C2S', name: 'ROTATION', meta: 'Δy:0.0082° gcd:OK', alert: false },
  { dir: 'C2S', name: 'TRANSACTION', meta: 'ack:31ms ring:48/64', alert: false },
  { dir: 'SPRT', name: 'AIM_SNAP', meta: 'LLR:+4.92 P:99.4%', alert: true },
  { dir: 'C2S', name: 'POS_LOOK', meta: 'pose:STAND 1.62m', alert: false },
  { dir: 'C2S', name: 'INTERACT', meta: 'wall_occ:CLEAR', alert: false },
];

/**
 * Layered CSS 3D tilt-reactive Glass & Obsidian Tactical Telemetry Console
 * housing a High-DPI 60fps Canvas Minecraft PvP Radar (F3+B wireframe cube,
 * GCD sensitivity grid, live packet stream, and interactive scan lock-on).
 */
export const HeroRadarConsole: React.FC<HeroRadarConsoleProps> = ({
  scanned,
  flagCount,
  onScanToggle,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scannedRef = useRef(scanned);
  const [tickIdx, setTickIdx] = useState(0);

  useEffect(() => {
    scannedRef.current = scanned;
  }, [scanned]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTickIdx((v) => (v + 1) % PACKET_FEED.length);
    }, 1150);
    return () => window.clearInterval(id);
  }, []);

  // CSS 3D cursor-reactive tilt
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), {
    stiffness: 180,
    damping: 22,
  });
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), {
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

  // High-DPI 60fps Minecraft PvP Radar Canvas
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
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let raf = 0;

    // Draw crisp isometric F3+B Minecraft wireframe hitbox cube
    const drawHitboxCube = (
      cx: number,
      cy: number,
      hw: number,
      hh: number,
      depth: number,
      locked: boolean,
    ) => {
      const dx = depth * 0.72;
      const dy = -depth * 0.5;
      const stroke = locked ? '#EF4444' : '#FAFAFA';
      const backAlpha = locked ? 'rgba(239,68,68,0.45)' : 'rgba(250,250,250,0.34)';

      // Back face
      ctx.strokeStyle = backAlpha;
      ctx.lineWidth = 1.1;
      ctx.strokeRect(cx - hw + dx, cy - hh + dy, hw * 2, hh * 2);

      // Connecting diagonals
      const corners: [number, number][] = [
        [cx - hw, cy - hh],
        [cx + hw, cy - hh],
        [cx - hw, cy + hh],
        [cx + hw, cy + hh],
      ];
      ctx.beginPath();
      corners.forEach(([x, y]) => {
        ctx.moveTo(x, y);
        ctx.lineTo(x + dx, y + dy);
      });
      ctx.stroke();

      // Front face
      ctx.fillStyle = locked ? 'rgba(220,38,38,0.12)' : 'rgba(255,255,255,0.03)';
      ctx.fillRect(cx - hw, cy - hh, hw * 2, hh * 2);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = locked ? 1.8 : 1.3;
      ctx.strokeRect(cx - hw, cy - hh, hw * 2, hh * 2);

      // F3+B Eye-height red horizontal plane
      const eyeY = cy - hh * 0.42;
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - hw, eyeY);
      ctx.lineTo(cx + hw, eyeY);
      ctx.lineTo(cx + hw + dx, eyeY + dy);
      ctx.stroke();

      // Looking direction blue/white vector (vanilla F3+B nod)
      ctx.strokeStyle = locked ? '#EF4444' : '#60A5FA';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + dx * 0.25, eyeY + dy * 0.25);
      ctx.lineTo(cx - hw * 1.45, eyeY + 12);
      ctx.stroke();
    };

    const render = () => {
      const w = canvas.clientWidth || 500;
      const h = canvas.clientHeight || 300;
      const compact = w < 380;
      const t = reduced ? 0.8 : (performance.now() - start) / 1000;
      const isLocked = scannedRef.current;

      // Obsidian glass background
      ctx.fillStyle = '#09090D';
      ctx.fillRect(0, 0, w, h);

      // Subtle radial tactical spotlight
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.62);
      grad.addColorStop(0, isLocked ? 'rgba(220,38,38,0.22)' : 'rgba(220,38,38,0.09)');
      grad.addColorStop(1, 'rgba(9,9,13,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // GCD Euclidean sensitivity grid
      const step = compact ? 24 : 32;
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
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

      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.min(w * 0.42, h * 0.44);

      // Range rings (1b..4b)
      [0.32, 0.58, 0.82, 1.0].forEach((frac, idx) => {
        ctx.strokeStyle =
          idx === 2
            ? isLocked
              ? 'rgba(239,68,68,0.45)'
              : 'rgba(16,185,129,0.34)'
            : 'rgba(255,255,255,0.09)';
        ctx.lineWidth = idx === 2 ? 1.2 : 1;
        ctx.setLineDash(idx === 2 ? [4, 4] : []);
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * frac, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Crosshair axes
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(cx - maxR - 8, cy);
      ctx.lineTo(cx + maxR + 8, cy);
      ctx.moveTo(cx, cy - maxR - 8);
      ctx.lineTo(cx, cy + maxR + 8);
      ctx.stroke();

      // Rotating radar sweep wedge
      const sweepAngle = t * (isLocked ? 2.4 : 1.05);
      const sweepSpan = 0.58;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR, sweepAngle - sweepSpan, sweepAngle);
      ctx.closePath();
      ctx.fillStyle = isLocked ? 'rgba(239,68,68,0.2)' : 'rgba(220,38,38,0.11)';
      ctx.fill();
      ctx.strokeStyle = isLocked ? 'rgba(239,68,68,0.85)' : 'rgba(250,250,250,0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweepAngle) * maxR, cy + Math.sin(sweepAngle) * maxR);
      ctx.stroke();
      ctx.restore();

      // Secondary ambient blip
      const bAngle = t * 0.45 + 2.2;
      const bx = cx + Math.cos(bAngle) * maxR * 0.68;
      const by = cy + Math.sin(bAngle * 1.15) * maxR * 0.45;
      ctx.fillStyle = 'rgba(16,185,129,0.85)';
      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `600 ${compact ? 8.5 : 9.5}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#10B981';
      ctx.textAlign = 'left';
      ctx.fillText('LEGIT 2.4b', bx + 7, by + 3);

      // Primary strafing target rendered as crisp 3D F3+B wireframe hitbox cube
      const tx = cx + (isLocked ? Math.sin(t * 0.8) * 14 : Math.sin(t * 0.9) * maxR * 0.34);
      const ty = cy + (isLocked ? -6 : Math.cos(t * 0.65) * maxR * 0.2);

      // Raycast trace line from center observer to target
      ctx.strokeStyle = isLocked ? '#EF4444' : 'rgba(250,250,250,0.35)';
      ctx.lineWidth = isLocked ? 1.8 : 1;
      ctx.setLineDash(isLocked ? [] : [3, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);

      drawHitboxCube(
        tx,
        ty,
        compact ? 17 : 24,
        compact ? 29 : 41,
        compact ? 14 : 20,
        isLocked,
      );

      // Lock-on expanding ring + F3+B L-brackets
      if (isLocked) {
        const pulse = (t * 1.2) % 1;
        ctx.strokeStyle = `rgba(239,68,68,${(1 - pulse).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(tx, ty, 32 + pulse * 36, 0, Math.PI * 2);
        ctx.stroke();

        const br = compact ? 38 : 54;
        const bl = 11;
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

        ctx.font = `700 ${compact ? 9 : 10}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#EF4444';
        ctx.textAlign = 'center';
        ctx.fillText('AIM-A LOCK • SPRT 99.4%', tx, ty + br + 15);
      }

      // Range ring legend labels
      ctx.font = `600 ${compact ? 8 : 9}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#71717A';
      ctx.textAlign = 'center';
      ctx.fillText('3.00b LIM', cx, cy - maxR * 0.82 - 6);
      ctx.fillStyle = '#A1A1AA';
      ctx.textAlign = 'left';
      ctx.fillText('GCD 0.0082°', 12, 16);
      ctx.textAlign = 'right';
      ctx.fillStyle = isLocked ? '#EF4444' : '#10B981';
      ctx.fillText(isLocked ? 'TARGET LOCKED' : '64T RING LIVE', w - 12, 16);

      if (!reduced) raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const visiblePackets = Array.from({ length: 3 }).map(
    (_, offset) => PACKET_FEED[(tickIdx + offset) % PACKET_FEED.length],
  );

  return (
    <div
      ref={wrapRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="scene-3d relative w-full h-full flex items-center justify-center p-2 sm:p-4"
    >
      <motion.div
        style={{ rotateX: rotX, rotateY: rotY }}
        className="preserve-3d relative w-full max-w-[660px] rounded-3xl border border-white/[0.14] bg-[#111114]/92 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_40px_90px_rgba(0,0,0,0.78)] overflow-hidden flex flex-col"
      >
        {/* Console Hardware Top Bezel */}
        <div className="px-4 sm:px-5 py-3 border-b border-white/[0.09] bg-[#18181C]/75 flex items-center justify-between gap-2 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.18em]">
          <span className="text-[#A1A1AA] whitespace-nowrap">
            <span className="sm:hidden">01 / PVP RADAR</span>
            <span className="hidden sm:inline">01 / TACTICAL PVP RADAR</span>
          </span>
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                scanned ? 'bg-[#EF4444]' : 'bg-[#10B981]'
              }`}
            />
            <span className={scanned ? 'text-[#EF4444] font-semibold' : 'text-[#10B981]'}>
              {scanned ? `LOCKED • +${flagCount}` : 'ARMED • 60 FPS'}
            </span>
          </span>
        </div>

        {/* High-DPI 60fps Live Radar Canvas */}
        <div className="relative w-full h-[250px] sm:h-[310px] lg:h-[340px] border-b border-white/[0.08]">
          <canvas
            ref={canvasRef}
            className="block w-full h-full"
            aria-label="Live VNIAC Minecraft PvP F3+B Radar"
          />
        </div>

        {/* Live Scrolling Packet Stream Bay */}
        <div className="px-4 sm:px-5 py-3 bg-[#0B0B0F] border-b border-white/[0.08] font-mono text-[10px] sm:text-[11px] space-y-1.5">
          {visiblePackets.map((pkt, i) => (
            <div
              key={`${pkt.name}-${tickIdx}-${i}`}
              className="flex items-center justify-between gap-2 whitespace-nowrap overflow-hidden"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold shrink-0 ${
                    pkt.alert || (scanned && i === 0)
                      ? 'bg-[#DC2626] text-[#FAFAFA]'
                      : 'bg-white/[0.08] text-[#A1A1AA]'
                  }`}
                >
                  {pkt.dir}
                </span>
                <span className="text-[#FAFAFA] truncate">{pkt.name}</span>
              </div>
              <span
                className={`text-[9.5px] sm:text-[10.5px] shrink-0 ${
                  pkt.alert || (scanned && i === 0) ? 'text-[#EF4444]' : 'text-[#71717A]'
                }`}
              >
                {pkt.meta}
              </span>
            </div>
          ))}
        </div>

        {/* Bottom Tactile Hardware Trigger Bar */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#111114] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <DotMatrixText
              text={String(flagCount).padStart(2, '0')}
              dotSize={2.4}
              gap={0.9}
              color={scanned ? '#EF4444' : '#FAFAFA'}
              dimColor="rgba(250,250,250,0.09)"
              glow={false}
            />
            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#A1A1AA] leading-tight">
              <div>FLAGS</div>
              <div className="text-[#71717A]">0 GC</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onScanToggle}
            className={`rounded-full px-4 py-2 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-1.5 border transition-all active:scale-[0.97] whitespace-nowrap ${
              scanned
                ? 'bg-[#DC2626] border-[#EF4444] text-[#FAFAFA] shadow-[0_0_20px_rgba(220,38,38,0.45)]'
                : 'bg-[#18181C] border-[#DC2626]/70 text-[#FAFAFA] hover:bg-[#DC2626]'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>{scanned ? 'RESET LOCK' : 'KÍCH HOẠT QUÉT'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

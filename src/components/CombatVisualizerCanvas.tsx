import React, { useEffect, useRef } from 'react';

interface CombatVisualizerCanvasProps {
  step: number;
  simReach: number; // 2.50..4.00 blocks for Reach/WallHit step
  wallEnabled: boolean;
}

/** Crisp pixel-art sprite helper — zero blurry bitmaps */
const drawPixelMatrix = (
  ctx: CanvasRenderingContext2D,
  grid: string[],
  palette: Record<string, string>,
  cx: number,
  cy: number,
  px: number,
) => {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const ox = cx - (cols * px) / 2;
  const oy = cy - (rows * px) / 2;
  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(ox + c * px), Math.round(oy + r * px), px, px);
    }
  }
};

const MACE_SPRITE = [
  '.....#####..',
  '....#MMMMM#.',
  '...#MHWWWHM#',
  '...#MCCCCCM#',
  '....#MMMMM#.',
  '...##..#..##',
  '..#H#..B....',
  '.#H#..B.....',
  '#H#..B......',
  '##..B.......',
  '...B........',
];
const MACE_PALETTE: Record<string, string> = {
  '#': '#1E293B',
  M: '#64748B',
  H: '#CBD5E1',
  W: '#FAFAFA',
  C: '#C86D2D',
  B: '#92400E',
};

const TOTEM_SPRITE = [
  '..###..###..',
  '.#GGGGGGGG#.',
  '##GGEGGEEG##',
  '#GGGOOOGGGG#',
  '#GGGGGGGGGG#',
  '.#G#GGGG#G#.',
  '..#G#GG#G#..',
  '...#GGGG#...',
  '...#G##G#...',
  '....####....',
];
const TOTEM_PALETTE: Record<string, string> = {
  '#': '#78350F',
  G: '#FACC15',
  E: '#10B981',
  O: '#FDE68A',
};

const CRYSTAL_OBSIDIAN = [
  'OOOOOOOOOO',
  'ODPOOPDDPO',
  'OPDDPPOOPO',
  'OODOPDPDOO',
  'OOOOOOOOOO',
];
const OBSIDIAN_PALETTE: Record<string, string> = {
  O: '#140F21',
  D: '#0A0712',
  P: '#3B2358',
};

/**
 * High-DPI 60fps HTML5 Canvas Minecraft PvP Visualizer with authentic pixel-art sprites,
 * 3D F3+B wireframe cubes, GCD sensitivity grid, ping rings, and interactive Reach raycast.
 */
export const CombatVisualizerCanvas: React.FC<CombatVisualizerCanvasProps> = ({
  step,
  simReach,
  wallEnabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ step, simReach, wallEnabled });

  useEffect(() => {
    stateRef.current = { step, simReach, wallEnabled };
  }, [step, simReach, wallEnabled]);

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
    let raf = 0;
    const start = performance.now();

    const drawGrid = (w: number, h: number) => {
      ctx.fillStyle = '#0B0B0F';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.045)';
      ctx.lineWidth = 1;
      const gap = 32;
      for (let x = gap; x < w; x += gap) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
        ctx.stroke();
      }
      for (let y = gap; y < h; y += gap) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
        ctx.stroke();
      }
    };

    const render = () => {
      const w = canvas.clientWidth || 720;
      const h = canvas.clientHeight || 360;
      const compact = w < 560;
      const t = reduced ? 0.5 : (performance.now() - start) / 1000;
      const { step: st, simReach: reach, wallEnabled: wall } = stateRef.current;

      const drawText = (
        text: string,
        x: number,
        y: number,
        color = '#A1A1AA',
        align: CanvasTextAlign = 'left',
        size?: number,
      ) => {
        const px = size ?? (compact ? 9.5 : 10.5);
        ctx.font = `600 ${px}px "JetBrains Mono", monospace`;
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y);
      };

      drawGrid(w, h);
      const padX = Math.max(16, compact ? 16 : 28);
      const midY = h * 0.52;

      if (st === 0) {
        // 1. AimA-D: 3D F3+B Hitbox Cube + GCD Sensitivity Grid + ΔYaw Trace
        const splitX = compact ? w * 0.48 : w * 0.51;
        const ox = padX + (compact ? 18 : 30);
        const oy = midY;
        const tx = Math.min(splitX - (compact ? 38 : 60), ox + w * 0.25);
        const ty = midY + Math.sin(t * 1.9) * (h * 0.12);
        const snap = Math.sin(t * 3.8) > 0.35;

        // FOV / GCD cone
        ctx.fillStyle = 'rgba(220,38,38,0.11)';
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(tx, ty - (compact ? 42 : 58));
        ctx.lineTo(tx, ty + (compact ? 42 : 58));
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(220,38,38,0.45)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Isometric 3D F3+B Wireframe Target Cube
        const hw = compact ? 16 : 22;
        const hh = compact ? 30 : 40;
        const dx = compact ? 10 : 14;
        const dy = compact ? -7 : -10;
        ctx.strokeStyle = snap ? 'rgba(239,68,68,0.45)' : 'rgba(250,250,250,0.3)';
        ctx.strokeRect(tx - hw + dx, ty - hh + dy, hw * 2, hh * 2);
        [
          [tx - hw, ty - hh],
          [tx + hw, ty - hh],
          [tx - hw, ty + hh],
          [tx + hw, ty + hh],
        ].forEach(([cx, cy]) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + dx, cy + dy);
          ctx.stroke();
        });
        ctx.strokeStyle = snap ? '#EF4444' : '#FAFAFA';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(tx - hw, ty - hh, hw * 2, hh * 2);
        // Eye-height line
        ctx.strokeStyle = '#EF4444';
        ctx.beginPath();
        ctx.moveTo(tx - hw, ty - hh * 0.44);
        ctx.lineTo(tx + hw, ty - hh * 0.44);
        ctx.lineTo(tx + hw + dx, ty - hh * 0.44 + dy);
        ctx.stroke();

        // Natural curve vs silent-aim snap
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.quadraticCurveTo((ox + tx) * 0.5, oy + 26, tx - hw * 1.15, ty + 14);
        ctx.stroke();

        if (snap) {
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(tx, ty - hh * 0.44);
          ctx.stroke();
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.arc(tx, ty - hh * 0.44, 4.5, 0, Math.PI * 2);
          ctx.fill();
          drawText(compact ? 'SNAP FLAG' : 'SNAP-REVERT FLAG', tx + 4, ty - hh - 16, '#EF4444', 'center');
        }

        ctx.strokeStyle = '#FAFAFA';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ox, oy, compact ? 8 : 10, 0, Math.PI * 2);
        ctx.stroke();
        drawText('PLAYER', ox, oy + (compact ? 24 : 30), '#A1A1AA', 'center');

        // Right: Live 64-Tick GCD delta oscilloscope
        const gx = splitX + (compact ? 8 : 14);
        const gw = w - gx - padX;
        const gy = compact ? 52 : 54;
        const gh = h - (compact ? 102 : 104);
        if (gw > 90) {
          ctx.strokeStyle = 'rgba(255,255,255,0.14)';
          ctx.strokeRect(gx, gy, gw, gh);
          drawText(compact ? 'ΔYAW / GCD' : '64-TICK ΔYAW / GCD (0.0082°)', gx, gy - 14, '#FAFAFA');

          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(16,185,129,0.5)';
          ctx.beginPath();
          ctx.moveTo(gx, gy + gh * 0.65);
          ctx.lineTo(gx + gw, gy + gh * 0.65);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = snap ? '#EF4444' : '#FAFAFA';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= 48; i++) {
            const u = i / 48;
            const px = gx + u * gw;
            const spike = i > 30 && i < 36 && snap ? -gh * 0.42 : 0;
            const py =
              gy +
              gh * 0.52 +
              Math.sin(u * 16 + t * 4.5) * gh * 0.14 +
              Math.cos(u * 7 - t * 2) * gh * 0.08 +
              spike;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          drawText(
            snap ? 'AIM-A SNAP' : '0 GC TRACK',
            gx,
            gy + gh + 18,
            snap ? '#EF4444' : '#10B981',
          );
        }
      } else if (st === 1) {
        // 2. CrystalAuraA: Pixel-Art End Crystal on Obsidian + Ping Ring + Cadence Wave
        const cx = compact ? w * 0.27 : w * 0.28;
        const cy = midY - 6;
        const maxR = Math.min(w * (compact ? 0.19 : 0.16), h * 0.31);

        [0.45, 0.72, 1.0].forEach((f, idx) => {
          ctx.strokeStyle = idx === 2 ? 'rgba(220,38,38,0.48)' : 'rgba(255,255,255,0.12)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
          ctx.stroke();
        });

        const pulse = (t * 0.85) % 1;
        ctx.strokeStyle = `rgba(232,121,249,${(1 - pulse).toFixed(2)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, pulse * maxR, 0, Math.PI * 2);
        ctx.stroke();

        // Pixel Obsidian block pedestal below crystal
        const obPx = compact ? 5 : 7;
        drawPixelMatrix(ctx, CRYSTAL_OBSIDIAN, OBSIDIAN_PALETTE, cx, cy + (compact ? 38 : 48), obPx);

        // Hovering End Crystal dual-cube + magenta/crimson pixel core
        const bob = Math.sin(t * 2.8) * 5;
        ctx.save();
        ctx.translate(cx, cy - 8 + bob);
        ctx.rotate(t * 0.9);
        const s = compact ? 15 : 21;
        ctx.strokeStyle = '#FAFAFA';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(-s, -s, s * 2, s * 2);
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = '#E879F9';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-s * 0.82, -s * 0.82, s * 1.64, s * 1.64);
        ctx.fillStyle = '#D946EF';
        ctx.fillRect(-s * 0.42, -s * 0.42, s * 0.84, s * 0.84);
        ctx.restore();

        drawText(compact ? 'CRYSTAL • 18ms' : 'END CRYSTAL • 18ms COMP', cx, h - 28, '#FAFAFA', 'center');

        const rx = compact ? w * 0.51 : w * 0.53;
        const rw = w - rx - padX;
        const ry = compact ? 54 : 60;
        const rh = h - (compact ? 116 : 128);
        if (rw > 90) {
          ctx.strokeStyle = 'rgba(255,255,255,0.14)';
          ctx.strokeRect(rx, ry, rw, rh);
          drawText(compact ? 'PLACE->BREAK σ' : 'HOTBAR PLACE -> BREAK σ', rx, ry - 16, '#FAFAFA');

          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          const steps = 16;
          for (let i = 0; i < steps; i++) {
            const x1 = rx + (i / steps) * rw;
            const x2 = rx + ((i + 1) / steps) * rw;
            const high = (i + Math.floor(t * 5)) % 2 === 0;
            const y = high ? ry + rh * 0.25 : ry + rh * 0.72;
            if (i === 0) ctx.moveTo(x1, y);
            else ctx.lineTo(x1, y);
            ctx.lineTo(x2, y);
          }
          ctx.stroke();

          drawText(
            compact ? 'SWING 0.04 FLAG' : 'EMPTY-SWING: 0.04 • LOW σ FLAG',
            rx,
            ry + rh + 22,
            '#EF4444',
          );
        }
      } else if (st === 2) {
        // 3. MaceSwapA: Pixel-Art 1.21 Mace Diving on Smash Arc + Swap Variance Bars
        const gx = padX + (compact ? 22 : 26);
        const gw = compact ? w * 0.44 : w * 0.5;
        const gy = compact ? 48 : 52;
        const gh = h - (compact ? 102 : 108);

        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx, gy + gh);
        ctx.lineTo(gx + gw, gy + gh);
        ctx.stroke();
        [0, 0.33, 0.66, 1].forEach((f, idx) => {
          const y = gy + gh - f * gh;
          drawText(`${idx * 4}B`, gx - 6, y, '#A1A1AA', 'right');
        });

        const cyc = (t * 0.78) % 1;
        ctx.strokeStyle = 'rgba(250,250,250,0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const u = i / 40;
          const x = gx + u * gw;
          const y = gy + u * u * gh;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Pixel-art 1.21 Heavy Core Mace diving down parabola
        const mx = gx + cyc * gw;
        const my = gy + cyc * cyc * gh;
        drawPixelMatrix(ctx, MACE_SPRITE, MACE_PALETTE, mx, my - 8, compact ? 3 : 4);

        if (cyc > 0.76) {
          const r = ((cyc - 0.76) / 0.24) * (compact ? 38 : 54);
          ctx.strokeStyle = `rgba(239,68,68,${(1 - r / (compact ? 38 : 54)).toFixed(2)})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(gx + gw, gy + gh, r, Math.PI, Math.PI * 2);
          ctx.stroke();
        }
        drawText(compact ? '1.21+ SMASH' : '1.21+ FALL-SMASH ARC', gx + gw * 0.5, gy + gh + 22, '#FAFAFA', 'center');

        const bx = compact ? w * 0.6 : w * 0.64;
        const bw = w - bx - padX;
        if (bw > 70) {
          drawText(compact ? 'SWAP Δ (ms)' : 'SWAP TIMING Δ (ms)', bx, gy - 14, '#FAFAFA');
          const count = 8;
          const gap = compact ? 4 : 6;
          const barW = Math.max(6, (bw - gap * (count - 1)) / count);
          for (let i = 0; i < count; i++) {
            const flag = i >= 4;
            const bh = flag ? gh * 0.66 + Math.sin(t * 7 + i * 0.3) * 4 : gh * (0.28 + (i % 3) * 0.16);
            ctx.fillStyle = flag ? '#DC2626' : '#10B981';
            ctx.fillRect(bx + i * (barW + gap), gy + gh - bh, barW, bh);
          }
          drawText(compact ? 'VAR 0.8ms FLAG' : 'VAR 0.8ms • AUTO-SWAP FLAG', bx, gy + gh + 22, '#EF4444');
        }
      } else if (st === 3) {
        // 4. ReachA / HitboxA / WallHitA: F3+B Wall Occlusion Raycast Simulator
        const stageW = w - padX * 2;
        const pxPerBlock = Math.min((stageW - (compact ? 42 : 80)) / 4.05, 165);
        const totalSpan = pxPerBlock * 4;
        const ax = padX + (stageW - totalSpan - 20) * 0.5;
        const crouch = Math.sin(t * 2.1) > 0.15;
        const eyeOffset = crouch ? 30 : 52;
        const groundY = h - (compact ? 58 : 64);
        const eyeY = groundY - 38 - eyeOffset;

        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.moveTo(ax, groundY);
        ctx.lineTo(ax + pxPerBlock * 4.06, groundY);
        ctx.stroke();

        for (let b = 0; b <= 4; b++) {
          const rx = ax + b * pxPerBlock;
          ctx.strokeStyle = b === 3 ? '#10B981' : 'rgba(255,255,255,0.22)';
          ctx.beginPath();
          ctx.moveTo(rx, groundY - 6);
          ctx.lineTo(rx, groundY + 8);
          ctx.stroke();
          drawText(compact ? `${b}b` : `${b}.00b`, rx, groundY + 22, b === 3 ? '#10B981' : '#A1A1AA', 'center');
        }

        // Attacker Minecraft pixel torso + head
        const torsoTop = eyeY + 10;
        ctx.fillStyle = '#27272A';
        ctx.strokeStyle = 'rgba(255,255,255,0.38)';
        ctx.lineWidth = 1.2;
        ctx.fillRect(ax - 12, torsoTop, 24, groundY - torsoTop);
        ctx.strokeRect(ax - 12, torsoTop, 24, groundY - torsoTop);
        ctx.fillRect(ax - 13, eyeY - 14, 26, 24);
        ctx.strokeRect(ax - 13, eyeY - 14, 26, 24);
        ctx.fillStyle = '#FAFAFA';
        ctx.fillRect(ax + 5, eyeY - 3, 5, 5);

        const wallX = ax + pxPerBlock * 1.85;
        if (wall) {
          const wallW = compact ? 24 : 36;
          ctx.fillStyle = 'rgba(63,63,70,0.94)';
          ctx.fillRect(wallX - wallW / 2, groundY - 140, wallW, 140);
          ctx.strokeStyle = '#A1A1AA';
          ctx.strokeRect(wallX - wallW / 2, groundY - 140, wallW, 140);
          ctx.strokeStyle = 'rgba(255,255,255,0.12)';
          ctx.beginPath();
          for (let wy = groundY - 112; wy < groundY; wy += 28) {
            ctx.moveTo(wallX - wallW / 2, wy);
            ctx.lineTo(wallX + wallW / 2, wy);
          }
          ctx.stroke();
          drawText('WALL BLOCK', wallX, groundY - 155, '#FAFAFA', 'center');
        }

        const tx = ax + reach * pxPerBlock;
        const breached = reach > 3.005 || wall;
        const targetColor = breached ? '#EF4444' : '#10B981';
        ctx.strokeStyle = targetColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(tx - 16, groundY - 108, 32, 108);
        ctx.fillStyle = breached ? 'rgba(220,38,38,0.12)' : 'rgba(16,185,129,0.1)';
        ctx.fillRect(tx - 16, groundY - 108, 32, 108);
        ctx.beginPath();
        ctx.moveTo(tx - 16, groundY - 92);
        ctx.lineTo(tx + 16, groundY - 92);
        ctx.stroke();

        ctx.strokeStyle = targetColor;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ax + 12, eyeY);
        ctx.lineTo(tx - 16, eyeY);
        ctx.stroke();

        ctx.fillStyle = targetColor;
        ctx.beginPath();
        ctx.arc(wall ? wallX : tx - 16, eyeY, 5.5, 0, Math.PI * 2);
        ctx.fill();

        const verdict = wall
          ? compact
            ? `WALLHIT • ${reach.toFixed(2)}b FLAG`
            : `WALLHIT OCCLUDED • ${reach.toFixed(2)}b FLAG`
          : reach > 3.005
            ? compact
              ? `REACH ${reach.toFixed(2)}b > 3.00b`
              : `REACH VIOLATION • ${reach.toFixed(2)}b > 3.00b`
            : `VALID REACH • ${reach.toFixed(2)}b ≤ 3.00b`;
        drawText(verdict, w * 0.5, 34, targetColor, 'center');
        drawText(
          compact ? (crouch ? 'POSE: CROUCH' : 'POSE: STAND') : crouch ? 'POSE: CROUCH (2-TICK INTERP)' : 'POSE: STAND (2-TICK INTERP)',
          ax,
          58,
          '#A1A1AA',
        );
      } else {
        // 5. AutoClickerA / AutoTotemA: Pixel-Art Totem + Organic Butterfly vs RNG Histogram
        const top = compact ? 58 : 66;
        const bottom = h - (compact ? 58 : 66);
        const chartH = bottom - top;
        const midX = w * 0.5;

        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.moveTo(midX, top - 8);
        ctx.lineTo(midX, bottom);
        ctx.stroke();

        // Crisp pixel-art Totem of Undying emblem perched at center top divider
        drawPixelMatrix(ctx, TOTEM_SPRITE, TOTEM_PALETTE, midX, 28, compact ? 3 : 3.5);

        drawText(
          compact ? 'BUTTERFLY • EXEMPT' : 'BUTTERFLY / DRAG • EXEMPT',
          padX,
          top - 16,
          '#10B981',
        );
        drawText(
          compact ? 'RNG MACRO • ALERT' : 'UNIFORM / TRI RNG • ALERT',
          midX + (compact ? 10 : 18),
          top - 16,
          '#EF4444',
        );

        const bars = compact ? 9 : 12;
        const gap = compact ? 4 : 6;
        const halfW = midX - padX - (compact ? 10 : 18);
        const barW = Math.max(5, (halfW - (bars - 1) * gap) / bars);

        for (let i = 0; i < bars; i++) {
          const x = padX + i * (barW + gap);
          const norm = Math.exp(-Math.pow((i - bars * 0.43) / (bars * 0.26), 2));
          const bh = Math.max(12, (norm * 0.8 + (Math.sin(t * 2.5 + i * 1.4) * 0.5 + 0.5) * 0.22) * chartH);
          ctx.fillStyle = '#10B981';
          ctx.fillRect(x, bottom - bh, barW, bh);
        }

        for (let i = 0; i < bars; i++) {
          const x = midX + (compact ? 10 : 18) + i * (barW + gap);
          const bh = (0.72 + Math.sin(t * 9 + i * 0.35) * 0.035) * chartH;
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x, bottom - bh, barW, bh);
        }

        drawText(
          compact ? 'TOTEM & SHIELD GUARDS: ACTIVE' : 'OFFHAND TOTEM GUARD • SHIELD-ATTACK GUARD: ACTIVE',
          w * 0.5,
          bottom + 28,
          '#FAFAFA',
          'center',
        );
      }

      if (!reduced) raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-full"
      aria-label="Live VNIAC Combat Detection Visualizer"
    />
  );
};

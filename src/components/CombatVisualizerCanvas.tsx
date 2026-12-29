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
  flipX = false,
) => {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const ox = cx - (cols * px) / 2;
  const oy = cy - (rows * px) / 2;
  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[flipX ? cols - 1 - c : c];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(ox + c * px), Math.round(oy + r * px), px, px);
    }
  }
};

const FIGHTER_SPRITE = [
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
const ATTACKER_PAL: Record<string, string> = {
  H: '#7F1D1D',
  E: '#FCA5A5',
  A: '#3F3F46',
  S: '#DC2626',
  L: '#18181B',
  B: '#DC2626',
};
const TARGET_PAL: Record<string, string> = {
  H: '#0E7490',
  E: '#CFFAFE',
  A: '#22D3EE',
  S: '#0891B2',
  L: '#1E293B',
  B: '#0E7490',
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

const STONE_BRICK_COL = [
  'LLLBLLLL',
  'DDDDDDDD',
  'BLLLLBBL',
  'DDDDDDDD',
  'LLBBLBBL',
  'DDDDDDDD',
  'BLBLLLBL',
  'DDDDDDDD',
];
const BRICK_PAL: Record<string, string> = {
  L: '#52525B',
  B: '#71717A',
  D: '#27272A',
};

/**
 * High-DPI 60fps HTML5 Canvas Minecraft PvP Visualizer with crisp pixel-art fighters,
 * End Crystal + hotbar [4]→[5] swap indicator, 1.21 Mace smash arc, Stone-Brick
 * WallHit raycast, and Totem of Undying histogram.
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
        // 1. AimA-D: Pixel-Art Minecraft Fighter locking onto F3+B Target Hitbox + ΔYaw / GCD Spike
        const splitX = compact ? w * 0.49 : w * 0.51;
        const ox = padX + (compact ? 22 : 42);
        const oy = midY + 4;
        const tx = Math.min(splitX - (compact ? 38 : 58), ox + w * 0.25);
        const ty = midY + Math.sin(t * 1.9) * (h * 0.11);
        const snap = Math.sin(t * 3.8) > 0.3;

        // FOV / GCD cone from attacker
        ctx.fillStyle = 'rgba(220,38,38,0.11)';
        ctx.beginPath();
        ctx.moveTo(ox + 10, oy - 12);
        ctx.lineTo(tx, ty - (compact ? 40 : 56));
        ctx.lineTo(tx, ty + (compact ? 40 : 56));
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(220,38,38,0.45)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Pixel Minecraft Attacker (replacing plain O circle!)
        const fpx = compact ? 4 : 5;
        drawPixelMatrix(ctx, FIGHTER_SPRITE, ATTACKER_PAL, ox, oy, fpx, false);
        drawText('ATTACKER', ox, oy + (compact ? 30 : 38), '#A1A1AA', 'center', compact ? 8 : 9.5);

        // Isometric 3D F3+B Target Wireframe + Cyan Target Fighter
        const hw = compact ? 19 : 25;
        const hh = compact ? 27 : 36;
        const dx = compact ? 10 : 14;
        const dy = compact ? -7 : -10;
        ctx.strokeStyle = snap ? 'rgba(239,68,68,0.45)' : 'rgba(34,211,238,0.34)';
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
        ctx.fillStyle = snap ? 'rgba(220,38,38,0.12)' : 'rgba(34,211,238,0.06)';
        ctx.fillRect(tx - hw, ty - hh, hw * 2, hh * 2);
        drawPixelMatrix(ctx, FIGHTER_SPRITE, TARGET_PAL, tx, ty + 2, fpx, true);
        ctx.strokeStyle = snap ? '#EF4444' : '#22D3EE';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(tx - hw, ty - hh, hw * 2, hh * 2);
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
        ctx.moveTo(ox + 12, oy - 12);
        ctx.quadraticCurveTo((ox + tx) * 0.5, oy + 26, tx - hw * 1.15, ty + 14);
        ctx.stroke();

        if (snap) {
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(ox + 12, oy - 12);
          ctx.lineTo(tx, ty - hh * 0.44);
          ctx.stroke();
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.arc(tx, ty - hh * 0.44, 4.5, 0, Math.PI * 2);
          ctx.fill();
          drawText(compact ? 'SNAP FLAG' : 'SNAP-REVERT FLAG', tx + 2, ty - hh - 16, '#EF4444', 'center');
        }

        // Right: Live 64-Tick ΔYaw / GCD spike oscilloscope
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
          ctx.lineWidth = 2.2;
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
        // 2. CrystalAuraA: Pixel-Art End Crystal on Obsidian + Ping Ring + Hotbar [4]→[5] Indicator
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

        const obPx = compact ? 5 : 7;
        drawPixelMatrix(ctx, CRYSTAL_OBSIDIAN, OBSIDIAN_PALETTE, cx, cy + (compact ? 38 : 48), obPx);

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

        drawText(compact ? 'CRYSTAL • 18ms' : 'END CRYSTAL • 18ms COMP', cx, h - 26, '#FAFAFA', 'center');

        const rx = compact ? w * 0.51 : w * 0.53;
        const rw = w - rx - padX;
        const ry = compact ? 50 : 54;
        const rh = h - (compact ? 128 : 140);
        if (rw > 90) {
          ctx.strokeStyle = 'rgba(255,255,255,0.14)';
          ctx.strokeRect(rx, ry, rw, rh);
          drawText(compact ? 'PLACE→BREAK σ' : 'HOTBAR PLACE → BREAK σ', rx, ry - 16, '#FAFAFA');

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

          // Hotbar slot swap indicator [4] -> [5]
          const slotY = ry + rh + 24;
          const activeSlot = Math.floor(t * 3.2) % 2;
          const boxW = compact ? 24 : 28;
          const drawSlot = (sx: number, label: string, selected: boolean) => {
            ctx.fillStyle = selected ? 'rgba(220,38,38,0.28)' : '#18181C';
            ctx.fillRect(sx, slotY - 12, boxW, 24);
            ctx.strokeStyle = selected ? '#EF4444' : 'rgba(255,255,255,0.22)';
            ctx.lineWidth = selected ? 1.8 : 1;
            ctx.strokeRect(sx, slotY - 12, boxW, 24);
            drawText(label, sx + boxW / 2, slotY, selected ? '#FAFAFA' : '#71717A', 'center', 10);
          };
          drawSlot(rx, '4', activeSlot === 0);
          drawText('→', rx + boxW + 11, slotY, '#EF4444', 'center', 11);
          drawSlot(rx + boxW + 22, '5', activeSlot === 1);
          drawText(compact ? 'σ 0.04 FLAG' : 'HOTBAR [4]→[5] • SWING 0.04', rx + boxW * 2 + 30, slotY, '#EF4444', 'left', compact ? 8.5 : 9.5);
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
        // 4. Reach / Hitbox / WallHit: Pixel-Art Fighters + Stone-Brick Wall + 3.42b Raycast
        const stageW = w - padX * 2;
        const pxPerBlock = Math.min((stageW - (compact ? 42 : 80)) / 4.05, 162);
        const totalSpan = pxPerBlock * 4;
        const ax = padX + (stageW - totalSpan - 20) * 0.5;
        const crouch = Math.sin(t * 2.1) > 0.15;
        const groundY = h - (compact ? 58 : 64);
        const figPx = compact ? 5 : 6;
        const eyeY = groundY - (crouch ? 38 : 48);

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

        // Pixel Attacker Fighter (shifted slightly lower when crouching!)
        drawPixelMatrix(ctx, FIGHTER_SPRITE, ATTACKER_PAL, ax, groundY - figPx * 5 + (crouch ? 8 : 0), figPx, false);

        // Pixel Stone-Brick Wall at 1.85b
        const wallX = ax + pxPerBlock * 1.85;
        if (wall) {
          const bPx = compact ? 4 : 5;
          for (let row = 0; row < 3; row++) {
            drawPixelMatrix(ctx, STONE_BRICK_COL, BRICK_PAL, wallX, groundY - bPx * 4 - row * bPx * 8, bPx);
          }
          drawText('STONE BRICK WALL', wallX, groundY - bPx * 24 - 16, '#FAFAFA', 'center', compact ? 8 : 9.5);
        }

        // Target Pixel Fighter + F3+B Hitbox Wireframe
        const tx = ax + reach * pxPerBlock;
        const breached = reach > 3.005 || wall;
        const targetColor = breached ? '#EF4444' : '#10B981';
        drawPixelMatrix(ctx, FIGHTER_SPRITE, TARGET_PAL, tx, groundY - figPx * 5, figPx, true);
        ctx.strokeStyle = targetColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(tx - figPx * 4.4, groundY - figPx * 10.6, figPx * 8.8, figPx * 10.6);

        ctx.strokeStyle = targetColor;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ax + figPx * 3, eyeY);
        ctx.lineTo(tx - figPx * 4.4, eyeY);
        ctx.stroke();

        ctx.fillStyle = targetColor;
        ctx.beginPath();
        ctx.arc(wall ? wallX : tx - figPx * 4.4, eyeY, 5.5, 0, Math.PI * 2);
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
        drawText(verdict, w * 0.5, 32, targetColor, 'center');
        drawText(
          compact ? (crouch ? 'POSE: CROUCH' : 'POSE: STAND') : crouch ? 'POSE: CROUCH (2-TICK INTERP)' : 'POSE: STAND (2-TICK INTERP)',
          ax,
          54,
          '#A1A1AA',
        );
      } else {
        // 5. AutoClickerA / AutoTotemA: Pixel-Art Totem + Butterfly vs RNG Histogram
        const top = compact ? 58 : 66;
        const bottom = h - (compact ? 58 : 66);
        const chartH = bottom - top;
        const midX = w * 0.5;

        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.moveTo(midX, top - 8);
        ctx.lineTo(midX, bottom);
        ctx.stroke();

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

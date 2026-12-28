/**
 * Real-time 320x180 HTML5 Canvas authentic Minecraft pixel-art OLED renderer.
 * Every texture pairs with THREE.NearestFilter for razor-sharp Minecraft texels.
 */

export const SCREEN_W = 320;
export const SCREEN_H = 180;

function drawMcChrome(
  ctx: CanvasRenderingContext2D,
  accent: string,
  title: string,
  rightStatus: string,
  activeSlot = 0
) {
  // Subtle CRT scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < SCREEN_H; y += 2) ctx.fillRect(0, y, SCREEN_W, 1);

  // Top telemetry bar
  ctx.fillStyle = 'rgba(9,10,15,0.92)';
  ctx.fillRect(0, 0, SCREEN_W, 18);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 17, SCREEN_W, 2);

  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F5F0E6';
  ctx.fillText(title, 7, 9);

  ctx.fillStyle = accent;
  ctx.textAlign = 'right';
  ctx.fillText(rightStatus, SCREEN_W - 7, 9);

  // Authentic Minecraft 9-slot pixel hotbar at bottom
  const slotSize = 18;
  const barW = 9 * slotSize;
  const barX = Math.floor((SCREEN_W - barW) / 2);
  const barY = SCREEN_H - 22;

  ctx.fillStyle = 'rgba(15,15,20,0.88)';
  ctx.fillRect(barX - 2, barY - 2, barW + 4, slotSize + 4);
  for (let s = 0; s < 9; s++) {
    const sx = barX + s * slotSize;
    ctx.fillStyle = '#1E2028';
    ctx.fillRect(sx + 1, barY + 1, slotSize - 2, slotSize - 2);
    ctx.strokeStyle = s === activeSlot ? '#F5F0E6' : '#52525B';
    ctx.lineWidth = s === activeSlot ? 2 : 1;
    ctx.strokeRect(sx + 1, barY + 1, slotSize - 2, slotSize - 2);
  }

  // Mini pixel hearts above left of hotbar (Minecraft HUD touch)
  for (let h = 0; h < 5; h++) {
    const hx = barX + h * 10;
    const hy = barY - 10;
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(hx, hy, 3, 3);
    ctx.fillRect(hx + 4, hy, 3, 3);
    ctx.fillRect(hx, hy + 2, 7, 3);
    ctx.fillRect(hx + 1, hy + 5, 5, 2);
    ctx.fillRect(hx + 3, hy + 7, 1, 1);
  }

  // Right status micro-readout
  ctx.font = 'bold 8px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('TPS 20.0  VL 0.4  0GC', barX + barW, barY - 6);
}

/** Recognizable pixel-art Minecraft player sprite */
function drawPixelPlayer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  netherite = false,
  crouch = false
) {
  const s = scale;
  const head = netherite ? '#3D3846' : '#B68A65';
  const visor = netherite ? '#DC2626' : '#2563EB';
  const chest = netherite ? '#4A4454' : '#0EA5E9';
  const trim = netherite ? '#27232E' : '#0284C7';
  const legs = netherite ? '#332E3A' : '#312E81';
  const bodyH = crouch ? 9 : 12;
  const headY = crouch ? y + 3 : y;

  // Head (8x8)
  ctx.fillStyle = head;
  ctx.fillRect(x, headY, 8 * s, 8 * s);
  // Eyes/visor
  ctx.fillStyle = visor;
  ctx.fillRect(x + 2 * s, headY + 4 * s, 2 * s, 2 * s);
  ctx.fillRect(x + 5 * s, headY + 4 * s, 2 * s, 2 * s);
  // Torso
  ctx.fillStyle = chest;
  ctx.fillRect(x, headY + 8 * s, 8 * s, bodyH * s);
  ctx.fillStyle = trim;
  ctx.fillRect(x + 2 * s, headY + 10 * s, 4 * s, 3 * s);
  // Arms
  ctx.fillStyle = netherite ? '#3B3644' : '#B68A65';
  ctx.fillRect(x - 3 * s, headY + 8 * s, 3 * s, 10 * s);
  ctx.fillRect(x + 8 * s, headY + 8 * s, 3 * s, 10 * s);
  // Legs
  ctx.fillStyle = legs;
  ctx.fillRect(x, headY + (8 + bodyH) * s, 3.5 * s, 10 * s);
  ctx.fillRect(x + 4.5 * s, headY + (8 + bodyH) * s, 3.5 * s, 10 * s);
}

/** Recognizable pixel-art End Crystal on Obsidian block */
function drawEndCrystal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: number
) {
  const bob = Math.round(Math.sin(t * 4) * 5);
  // Bedrock base pad
  ctx.fillStyle = '#4B5563';
  ctx.fillRect(cx - 18, cy + 28, 36, 8);
  ctx.fillStyle = '#1F2937';
  ctx.fillRect(cx - 14, cy + 30, 8, 4);
  ctx.fillRect(cx + 4, cy + 30, 10, 4);

  // Obsidian block underneath
  ctx.fillStyle = '#1B162B';
  ctx.fillRect(cx - 24, cy + 36, 48, 34);
  ctx.fillStyle = '#372C54';
  ctx.fillRect(cx - 20, cy + 40, 10, 10);
  ctx.fillRect(cx + 6, cy + 48, 12, 12);
  ctx.fillRect(cx - 8, cy + 56, 8, 8);
  ctx.strokeStyle = '#6D5D9B';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 24, cy + 36, 48, 34);

  // Rotating glass frame + glowing magenta/crimson inner octahedron
  const spin = Math.max(8, Math.round(Math.abs(Math.cos(t * 3.2)) * 26));
  const y = cy - 4 + bob;
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 17, y - 17, 34, 34);
  ctx.strokeStyle = '#FDA4AF';
  ctx.strokeRect(cx - Math.floor(spin / 2) - 4, y - 12, spin + 8, 24);
  ctx.fillStyle = '#DB2777';
  ctx.fillRect(cx - Math.floor(spin / 2), y - 8, spin, 16);
  ctx.fillStyle = '#FBCFE8';
  ctx.fillRect(cx - Math.floor(spin / 4), y - 4, Math.max(4, Math.floor(spin / 2)), 8);
}

/** Recognizable pixel-art 1.21 Mace */
function drawPixelMace(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1
) {
  const s = scale;
  // Breeze rod shaft (pale cyan/cream handle)
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(x - 2 * s, y + 6 * s, 4 * s, 26 * s);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(x - 1 * s, y + 8 * s, 2 * s, 22 * s);
  // Heavy core head (dark steel + cyan/cobalt trim)
  ctx.fillStyle = '#334155';
  ctx.fillRect(x - 12 * s, y - 10 * s, 24 * s, 18 * s);
  ctx.fillStyle = '#64748B';
  ctx.fillRect(x - 10 * s, y - 8 * s, 20 * s, 14 * s);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(x - 6 * s, y - 4 * s, 12 * s, 6 * s);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(x - 3 * s, y - 2 * s, 6 * s, 4 * s);
}

/** Recognizable pixel-art Totem of Undying */
function drawPixelTotem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 2
) {
  const s = scale;
  // Gold silhouette
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(x + 2 * s, y, 10 * s, 8 * s); // head
  ctx.fillRect(x, y + 8 * s, 14 * s, 5 * s); // outstretched arms
  ctx.fillRect(x + 3 * s, y + 13 * s, 8 * s, 9 * s); // torso/base
  ctx.fillStyle = '#CA8A04';
  ctx.fillRect(x + 3 * s, y + 1, 8 * s, 2 * s);
  ctx.fillRect(x + 4 * s, y + 14 * s, 6 * s, 3 * s);
  // Glowing emerald eyes
  ctx.fillStyle = '#10B981';
  ctx.fillRect(x + 4 * s, y + 3 * s, 2 * s, 2 * s);
  ctx.fillRect(x + 8 * s, y + 3 * s, 2 * s, 2 * s);
  ctx.fillStyle = '#6EE7B7';
  ctx.fillRect(x + 4 * s, y + 3 * s, 1 * s, 1 * s);
  ctx.fillRect(x + 8 * s, y + 3 * s, 1 * s, 1 * s);
}

/** Chapter 1 OLED: Awakened Obsidian Observer / Warden-style Crimson Sentinel HUD */
export function drawSentinelScreen(
  ctx: CanvasRenderingContext2D,
  t: number,
  px: number,
  py: number,
  locked = false,
  flagCount = 0
) {
  ctx.fillStyle = locked ? '#1F0508' : '#0B0407';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Subtle dark obsidian tile grid
  ctx.fillStyle = locked ? 'rgba(239,68,68,0.2)' : 'rgba(220,38,38,0.09)';
  for (let x = 16; x < SCREEN_W; x += 16) ctx.fillRect(x, 18, 1, SCREEN_H - 42);
  for (let y = 18; y < SCREEN_H - 24; y += 16) ctx.fillRect(0, y, SCREEN_W, 1);

  const cx = SCREEN_W / 2;
  const cy = SCREEN_H / 2 - 4;
  const lx = Math.max(-22, Math.min(22, px * 24));
  const ly = Math.max(-11, Math.min(11, -py * 14));

  // Sweeping redstone radar beam
  const scanX = Math.floor(((t * (locked ? 210 : 82)) % (SCREEN_W - 20)) + 10);
  ctx.fillStyle = locked ? 'rgba(239,68,68,0.28)' : 'rgba(220,38,38,0.16)';
  ctx.fillRect(scanX - 16, 19, 16, SCREEN_H - 44);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(scanX, 19, 2, SCREEN_H - 44);

  // Stepped pixel Observer/Sentinel face housing
  ctx.fillStyle = locked ? '#2A0810' : '#1C1424';
  ctx.fillRect(cx - 88, cy - 42, 176, 84);
  ctx.strokeStyle = locked ? '#EF4444' : '#5B4D7A';
  ctx.lineWidth = locked ? 3 : 2;
  ctx.strokeRect(cx - 88, cy - 42, 176, 84);

  // Corner redstone rune ticks
  ctx.fillStyle = locked ? '#FFF5E6' : '#DC2626';
  ctx.fillRect(cx - 84, cy - 38, 8, 8);
  ctx.fillRect(cx + 76, cy - 38, 8, 8);
  ctx.fillRect(cx - 84, cy + 30, 8, 8);
  ctx.fillRect(cx + 76, cy + 30, 8, 8);

  // Twin awakened Sentinel eyes tracking mouse cursor (or locked crosshair targets!)
  const blink = !locked && Math.sin(t * 0.85) > 0.975;
  [-44, 44].forEach((offset) => {
    const ex = Math.round(cx + offset + lx * (locked ? 0.08 : 0.25));
    const ey = Math.round(cy - 6 + ly * (locked ? 0.08 : 0.2));
    ctx.fillStyle = '#3B080C';
    ctx.fillRect(ex - 26, ey - 14, 52, 28);
    if (!blink) {
      ctx.fillStyle = locked ? '#FF1F1F' : '#DC2626';
      ctx.fillRect(ex - 22, ey - 10, 44, 20);
      if (locked) {
        // Crosshair lock-on target rings inside eyes
        ctx.strokeStyle = '#FFF5E6';
        ctx.lineWidth = 2;
        ctx.strokeRect(ex - 12, ey - 8, 24, 16);
        ctx.fillStyle = '#FFF5E6';
        ctx.fillRect(ex - 18, ey - 1, 36, 2);
        ctx.fillRect(ex - 1, ey - 12, 2, 24);
      } else {
        ctx.fillStyle = '#F87171';
        ctx.fillRect(ex - 18, ey - 6, 36, 12);
        const pxPos = Math.round(ex + lx * 0.55);
        const pyPos = Math.round(ey + ly * 0.35);
        ctx.fillStyle = '#FFF5E6';
        ctx.fillRect(pxPos - 5, pyPos - 5, 10, 10);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(pxPos - 2, pyPos - 2, 4, 4);
      }
    } else {
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(ex - 22, ey - 2, 44, 4);
    }
  });

  if (locked) {
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(cx - 56, cy + 16, 112, 18);
    ctx.fillStyle = '#FFF5E6';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`FLAGGED #${String(flagCount).padStart(2, '0')}`, cx, cy + 25);
  } else {
    // Mini pixel Shield-V emblem center lower
    ctx.fillStyle = '#F5F0E6';
    ctx.fillRect(cx - 8, cy + 16, 4, 10);
    ctx.fillRect(cx + 4, cy + 16, 4, 10);
    ctx.fillRect(cx - 5, cy + 24, 10, 4);
    ctx.fillRect(cx - 2, cy + 28, 4, 4);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(cx - 3, cy + 16, 6, 6);
  }

  // Tracking crosshair reticle
  const tx = Math.round(cx + lx * 1.45);
  const ty = Math.round(cy + ly * 1.0);
  ctx.fillStyle = locked ? '#EF4444' : 'rgba(245,240,230,0.9)';
  ctx.fillRect(tx - 12, ty, 7, 2);
  ctx.fillRect(tx + 5, ty, 7, 2);
  ctx.fillRect(tx, ty - 12, 2, 7);
  ctx.fillRect(tx, ty + 5, 2, 7);

  drawMcChrome(
    ctx,
    '#DC2626',
    'SENTINEL // OBSERVER-01',
    locked ? `FLAG #${String(flagCount).padStart(2, '0')}` : 'LOCK: 0 GC',
    4
  );
}

/** Chapter 2 OLED: 5 crisp authentic Minecraft pixel-art combat visualizations */
export function drawCombatScreen(
  ctx: CanvasRenderingContext2D,
  t: number,
  stepIndex: number
) {
  ctx.fillStyle = '#090C14';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Minecraft arena floor strip
  ctx.fillStyle = '#1E2430';
  ctx.fillRect(0, 128, SCREEN_W, 24);
  ctx.fillStyle = '#2B3345';
  for (let x = 0; x < SCREEN_W; x += 20) ctx.fillRect(x, 128, 18, 8);

  if (stepIndex === 0) {
    // Scene 1: AimA-D — Netherite player vs target inside F3+B wireframe hitbox + GCD cone
    drawPixelPlayer(ctx, 42, 62, 2.2, true, false);
    const tx = 212 + Math.round(Math.sin(t * 2.1) * 16);
    drawPixelPlayer(ctx, tx, 62, 2.2, false, false);

    // Minecraft F3+B style white/red hitbox wireframe box
    const snap = Math.sin(t * 5.8) > 0.35;
    ctx.strokeStyle = snap ? '#DC2626' : '#F5F0E6';
    ctx.lineWidth = 2;
    ctx.strokeRect(tx - 12, 54, 42, 74);
    // Eye-level red band on hitbox (authentic F3+B detail!)
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(tx - 12, 72, 42, 2);

    // GCD dotted sensitivity cone
    ctx.fillStyle = 'rgba(220,38,38,0.16)';
    ctx.beginPath();
    ctx.moveTo(64, 78);
    ctx.lineTo(tx - 12, 54);
    ctx.lineTo(tx + 30, 126);
    ctx.closePath();
    ctx.fill();

    // True ray vs silent-aim snap ray
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 78);
    ctx.lineTo(tx - 24, 102);
    ctx.stroke();

    if (snap) {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, 78);
      ctx.lineTo(tx + 8, 72);
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(102, 26, 118, 18);
      ctx.fillStyle = '#FFF5E6';
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('AIM-A SNAP FLAG', 161, 35);
    }

    // Left GCD numeric card
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(10, 26, 84, 28);
    ctx.strokeStyle = '#475569';
    ctx.strokeRect(10, 26, 84, 28);
    ctx.fillStyle = '#F5F0E6';
    ctx.font = 'bold 8px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('GCD 0.0082°', 15, 36);
    ctx.fillStyle = '#34D399';
    ctx.fillText('64T ZERO-GC', 15, 47);

    drawMcChrome(ctx, '#DC2626', 'AimA-D // F3+B HITBOX', snap ? 'FLAG' : 'LOCK', 0);
  } else if (stepIndex === 1) {
    // Scene 2: CrystalAuraA — End Crystal on Obsidian + ping-comp ring + hotbar [4]->[5]
    const cx = 160;
    const ring = ((t * 1.45) % 1) * 58;
    ctx.strokeStyle = `rgba(236,72,153,${(1 - ring / 58).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, 62, ring + 14, 0, Math.PI * 2);
    ctx.stroke();

    drawEndCrystal(ctx, cx, 64, t);

    // Telemetry left card
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(10, 28, 108, 66);
    ctx.strokeStyle = '#6D5D9B';
    ctx.strokeRect(10, 28, 108, 66);
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('SPAWN -> HIT', 16, 42);
    ctx.fillStyle = '#34D399';
    ctx.fillText('18ms COMP', 16, 56);
    ctx.fillStyle = '#F87171';
    ctx.fillText('EMPTY SWING: 0.04', 16, 70);
    ctx.fillStyle = '#FBBF24';
    ctx.fillText('SLOT [4] -> [5]', 16, 84);

    // Hotbar cadence wave right
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(204, 28, 106, 66);
    ctx.strokeStyle = '#DC2626';
    ctx.strokeRect(204, 28, 106, 66);
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('CADENCE WAVE', 212, 42);
    ctx.strokeStyle = '#EC4899';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < 90; x += 6) {
      const y = 70 + (Math.floor(x / 6 + t * 9) % 2 === 0 ? -12 : 12);
      if (x === 0) ctx.moveTo(212 + x, y);
      else ctx.lineTo(212 + x, y);
    }
    ctx.stroke();

    const activeSlot = Math.floor(t * 6) % 2 === 0 ? 3 : 4;
    drawMcChrome(ctx, '#EC4899', 'CrystalAuraA // END CRYSTAL', 'PING COMP', activeSlot);
  } else if (stepIndex === 2) {
    // Scene 3: MaceSwapA — falling 1.21 Mace + smash shockwave + swap cadence bar
    const cycle = (t * 0.95) % 1;
    const mx = 104 + Math.round(cycle * 38);
    const my = 36 + Math.round(cycle * cycle * 66);

    // Height ruler blocks
    for (let b = 0; b < 5; b++) {
      ctx.fillStyle = b % 2 === 0 ? '#475569' : '#334155';
      ctx.fillRect(14, 28 + b * 20, 10, 16);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = 'bold 8px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${(5 - b) * 3}B`, 28, 36 + b * 20);
    }

    // Arc trail
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) {
      const u = (i / 14) * cycle;
      const ax = 104 + u * 38;
      const ay = 36 + u * u * 66;
      if (i === 0) ctx.moveTo(ax, ay);
      else ctx.lineTo(ax, ay);
    }
    ctx.stroke();

    drawPixelMace(ctx, mx, my, 1.15);

    if (cycle > 0.72) {
      const rad = ((cycle - 0.72) / 0.28) * 56;
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 3;
      ctx.strokeRect(142 - rad, 118 - rad * 0.16, rad * 2, 12);
    }

    // Swap timing variance bars right
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(204, 28, 104, 92);
    ctx.strokeStyle = '#475569';
    ctx.strokeRect(204, 28, 104, 92);
    ctx.fillStyle = '#F5F0E6';
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SWAP Δ CADENCE', 212, 42);
    for (let i = 0; i < 6; i++) {
      const bh = 38 + Math.round(Math.sin(t * 2 + i * 0.2) * 3);
      ctx.fillStyle = i >= 3 ? '#DC2626' : '#34D399';
      ctx.fillRect(212 + i * 14, 104 - bh, 10, bh);
    }
    ctx.fillStyle = '#F87171';
    ctx.fillText('VAR: 0.8ms FLAG', 212, 112);

    drawMcChrome(ctx, '#38BDF8', 'MaceSwapA // MC 1.21+', 'FALL-SMASH', 2);
  } else if (stepIndex === 3) {
    // Scene 4: Reach / Hitbox / WallHit — Stone Brick wall + 3.00b vs 3.42b raycast
    const crouch = Math.floor(t * 1.3) % 2 === 1;
    drawPixelPlayer(ctx, 30, 62, 2.0, true, crouch);
    drawPixelPlayer(ctx, 250, 62, 2.0, false, false);

    // Recognizable Minecraft Stone Brick wall occluding the ray
    const wx = 148;
    ctx.fillStyle = '#64748B';
    ctx.fillRect(wx, 34, 34, 94);
    for (let y = 34; y < 128; y += 16) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(wx, y, 34, 2);
      ctx.fillRect(wx + (Math.floor(y / 16) % 2 === 0 ? 16 : 8), y, 2, 16);
    }
    ctx.strokeStyle = '#94A3B8';
    ctx.strokeRect(wx, 34, 34, 94);

    const eyeY = crouch ? 78 : 70;
    // Green 3.00b valid reach segment
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(46, eyeY);
    ctx.lineTo(wx, eyeY);
    ctx.stroke();

    // Crimson 3.42b wall-breach raycast violation
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(wx, eyeY);
    ctx.lineTo(250, 74);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#DC2626';
    ctx.fillRect(wx - 5, eyeY - 5, 10, 10);
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('WALLHIT 3.42b', 202, 42);
    ctx.fillStyle = '#22C55E';
    ctx.fillText('LIMIT 3.00b', 96, 42);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(crouch ? 'EYE: CROUCH 2T' : 'EYE: STAND 2T', 96, 56);

    drawMcChrome(ctx, '#DC2626', 'Reach / Hitbox / WallHit', '3.00b LIM', 1);
  } else {
    // Scene 5: AutoClickerA / AutoTotemA — Pixel Totem of Undying + CPS histogram
    drawPixelTotem(ctx, 272, 34, 2.2);
    ctx.font = 'bold 8px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#34D399';
    ctx.fillText('TOTEM OK', 286, 94);
    ctx.fillText('SHIELD OK', 286, 106);

    // Histogram left vs right
    const baseY = 114;
    for (let i = 0; i < 18; i++) {
      const bx = 14 + i * 13.5;
      const right = i >= 9;
      const h = right
        ? 46 + Math.round(Math.sin(t * 10 + i * 0.25) * 2) // flat uniform RNG macro
        : 12 + Math.round((Math.sin(i * 0.72 + t * 1.4) * 0.5 + 0.5) * 52); // organic butterfly/drag
      ctx.fillStyle = right ? '#DC2626' : '#22C55E';
      ctx.fillRect(bx, baseY - h, 10, h);
    }

    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#22C55E';
    ctx.fillText('BUTTERFLY EXEMPT', 14, 32);
    ctx.fillStyle = '#EF4444';
    ctx.fillText('RNG MACRO FLAG', 138, 32);

    drawMcChrome(ctx, '#22C55E', 'AutoClicker / AutoTotem', 'RNG CHK', 8);
  }
}

/** Chapter 3 OLED: Authentic Minecraft dark console readout & teardown telemetry */
export function drawNativeScreen(
  ctx: CanvasRenderingContext2D,
  t: number,
  stepIndex: number,
  faderValue: number
) {
  ctx.fillStyle = '#060A15';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  ctx.textAlign = 'left';
  ctx.font = 'bold 10px "JetBrains Mono", monospace';

  if (stepIndex === 0) {
    const layers = [
      '01 OBSIDIAN SHELL',
      '02 REDSTONE BUS',
      '03 PCB • RUST #![no_std]',
      '04 CUT-COPPER FAN',
      '05 REAR CHASSIS',
    ];
    layers.forEach((lbl, i) => {
      const y = 26 + i * 21;
      const active = Math.floor(t * 2.4) % 5 === i;
      ctx.fillStyle = active ? '#1D4ED8' : '#10182C';
      ctx.fillRect(14, y, 178, 17);
      ctx.strokeStyle = active ? '#93C5FD' : '#334155';
      ctx.strokeRect(14, y, 178, 17);
      ctx.fillStyle = active ? '#FFFFFF' : '#CBD5E1';
      ctx.fillText(lbl, 22, y + 9);
    });
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('80.2 KB', 210, 44);
    ctx.fillStyle = '#60A5FA';
    ctx.fillText('3-OS IN 1 JAR', 210, 66);
    ctx.fillStyle = '#34D399';
    ctx.fillText('ZERO-GC OK', 210, 88);
    ctx.fillStyle = '#DC2626';
    ctx.fillText('L7 STRIPPED', 210, 110);
    drawMcChrome(ctx, '#3B82F6', 'NATIVE CORE // 5-LAYER', 'EXPLODED', 4);
  } else if (stepIndex === 1) {
    const mult = (1 + faderValue * 3).toFixed(1);
    const ty = Math.round(98 - faderValue * 52);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(14, ty);
    ctx.lineTo(304, ty);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#60A5FA';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= 284; x += 6) {
      const y =
        126 - (Math.sin(x * 0.04 + t * 2.5) * 14 + (x / 284) * (28 + faderValue * 42));
      if (x === 0) ctx.moveTo(18 + x, y);
      else ctx.lineTo(18 + x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#F5F0E6';
    ctx.fillText(`SPRT FADER: ${mult}X`, 16, 30);
    ctx.fillStyle = '#34D399';
    ctx.fillText('FALSE-FLAG: LOW', 176, 30);
    ctx.fillStyle = '#EF4444';
    ctx.fillText('H1 THRESHOLD', 16, Math.max(44, ty - 7));
    drawMcChrome(ctx, '#3B82F6', 'SPRT ENGINE // COMPARATOR', `${mult}X`, 3);
  } else if (stepIndex === 2) {
    const bins = [
      { os: 'linux-x86_64.so', kb: '27.4 KB' },
      { os: 'linux-arm64.so', kb: '26.1 KB' },
      { os: 'windows-x64.dll', kb: '26.7 KB' },
    ];
    bins.forEach((b, i) => {
      const y = 30 + i * 30;
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(14, y, 292, 24);
      ctx.strokeStyle = '#3B82F6';
      ctx.strokeRect(14, y, 292, 24);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('[OK]', 22, y + 12);
      ctx.fillStyle = '#F5F0E6';
      ctx.fillText(b.os, 60, y + 12);
      ctx.fillStyle = '#93C5FD';
      ctx.textAlign = 'right';
      ctx.fillText(b.kb, 296, y + 12);
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText('EMBEDDED IN 1 JAR • NO RUST SETUP', 14, 132);
    drawMcChrome(ctx, '#3B82F6', 'MULTI-OS NATIVE LOADER', '80.2 KB', 2);
  } else if (stepIndex === 3) {
    ctx.fillStyle = '#34D399';
    ctx.fillText('[LOCK] RegisterNatives: ENFORCED', 14, 34);
    ctx.fillStyle = '#60A5FA';
    ctx.fillText('[OBF]  Symbols: STRIPPED (L7)', 14, 54);
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('[HASH] Anti-Tamper: VERIFIED', 14, 74);
    ctx.fillStyle = '#EF4444';
    ctx.fillText('[SEC]  Java Fallback: NONE', 14, 94);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(14, 110, 292, 24);
    ctx.strokeStyle = '#DC2626';
    ctx.strokeRect(14, 110, 292, 24);
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('7F 45 4C 46 02 01 01 00 • 80.2 KB', 22, 122);
    drawMcChrome(ctx, '#DC2626', 'LAYER 7 OBF & INTEGRITY', 'SEALED', 5);
  } else {
    // Authentic Minecraft dark chat/console readout
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.fillRect(10, 24, 300, 116);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(10, 24, 300, 116);
    ctx.fillStyle = '#60A5FA';
    ctx.fillText('> /vniac doctor', 18, 38);
    ctx.fillStyle = '#22C55E';
    ctx.fillText('[VNIAC] Native Rust/JNI: LOADED (80.2 KB)', 18, 58);
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('OS: linux-x86_64  |  Java 21+', 18, 76);
    ctx.fillStyle = '#FBBF24';
    ctx.fillText('GrimAC Detected -> VelocityA Auto-OFF', 18, 96);
    ctx.fillStyle = '#34D399';
    ctx.fillText('Zero-GC: OK  |  Paper/Folia 1.21.11+', 18, 116);
    drawMcChrome(ctx, '#22C55E', 'MINECRAFT CONSOLE // DOCTOR', 'OK', 6);
  }
}

/** Chapter 4 OLED: Emerald Thermal Receipt Printer live telemetry screen */
export function drawPrinterScreen(
  ctx: CanvasRenderingContext2D,
  t: number,
  printing: boolean,
  progress: number
) {
  ctx.fillStyle = '#031712';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Subtle emerald pixel matrix background
  ctx.fillStyle = 'rgba(16,185,129,0.09)';
  for (let x = 16; x < SCREEN_W; x += 16) ctx.fillRect(x, 18, 1, SCREEN_H - 42);
  for (let y = 18; y < SCREEN_H - 24; y += 16) ctx.fillRect(0, y, SCREEN_W, 1);

  ctx.textAlign = 'left';
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.fillStyle = '#A7F3D0';
  ctx.fillText('TARGET: xPvP_Pro', 16, 36);
  ctx.fillStyle = '#34D399';
  ctx.textAlign = 'right';
  ctx.fillText('PING: 32ms', SCREEN_W - 16, 36);

  ctx.textAlign = 'left';
  ctx.fillStyle = printing ? '#FBBF24' : '#6EE7B7';
  ctx.font = 'bold 12px "JetBrains Mono", monospace';
  const dots = '.'.repeat((Math.floor(t * 4) % 3) + 1);
  ctx.fillText(printing ? `PRINTING RECEIPT${dots}` : `RECORDING${dots}`, 16, 62);

  // Progress bar frame
  const bx = 16;
  const by = 80;
  const bw = SCREEN_W - 32;
  ctx.fillStyle = '#062C22';
  ctx.fillRect(bx, by, bw, 22);
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, 22);
  const fillPct = printing ? Math.min(1, progress) : 0.45 + Math.sin(t * 1.4) * 0.35;
  ctx.fillStyle = printing ? '#F5F0E6' : '#10B981';
  ctx.fillRect(bx + 3, by + 3, Math.round((bw - 6) * fillPct), 16);

  // Lower live summary pills
  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.fillStyle = '#F5F0E6';
  ctx.fillText('AimA VL: 6', 16, 122);
  ctx.fillStyle = '#F87171';
  ctx.fillText('SPRT: 99.4%', 110, 122);
  ctx.fillStyle = '#34D399';
  ctx.textAlign = 'right';
  ctx.fillText(printing ? 'CSV SAVED' : 'BUFFER 64T', SCREEN_W - 16, 122);

  drawMcChrome(ctx, '#10B981', 'TELEMETRY // RECORDER', printing ? 'PRINT' : 'READY', 3);
}

/** Chapter 5 OLED: Dev API Microcomputer switching between Java 21 API and Rust #![no_std] cartridges */
export function drawDevConsoleScreen(
  ctx: CanvasRenderingContext2D,
  t: number,
  cartridge: 'java' | 'rust',
  snippetIdx: number
) {
  ctx.fillStyle = cartridge === 'java' ? '#0C0A12' : '#081224';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  ctx.textAlign = 'left';
  ctx.font = 'bold 9.5px "JetBrains Mono", monospace';

  if (cartridge === 'java') {
    const snippets: string[][] = [
      [
        '@EventHandler',
        'public void onFlag(VniacFlagEvent e) {',
        '  var chk = e.getCheck(); // AimA',
        '  if (e.getSprtProb() > 0.99) {',
        '    discord.alert(e.getPlayer(), chk);',
        '  }',
        '}',
      ],
      [
        '// VelocityA Coexistence Hook',
        'VniacAPI api = Vniac.getAPI();',
        'api.getCoexistence().detect();',
        '// GrimAC -> VelocityA AUTO-OFF',
        'api.reloadAsync(); // Zero-Lag',
        'HEX: 0x0A 0x2F 0x18 0x7E [PKT]',
      ],
    ];
    const lines = snippets[snippetIdx % snippets.length];
    lines.forEach((line, i) => {
      ctx.fillStyle = line.startsWith('//')
        ? '#94A3B8'
        : line.includes('Vniac')
          ? '#FBBF24'
          : '#F5F0E6';
      ctx.fillText(line, 12, 32 + i * 16);
    });
    // Mini hex monitor bar
    const pulse = Math.floor(t * 8) % 10;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i === pulse ? '#DC2626' : '#334155';
      ctx.fillRect(12 + i * 29, 134, 24, 6);
    }
    drawMcChrome(ctx, '#F59E0B', 'CART-1 // JAVA 21 vn.vniac.api', 'OK', 0);
  } else {
    const snippets: string[][] = [
      [
        '#[no_std] // 80.2 KB Native Binary',
        'pub extern "C" fn register_natives(',
        '  env: JNIEnv) -> jint {',
        '  // RegisterNatives ONLY (L7 OBF)',
        '  sprt::update_llr(delta_yaw, gcd)',
        '}',
        'PARITY: 0 GC  |  3-OS IN 1 JAR',
      ],
      [
        '// Bridge Flow: PacketEvents -> JNI',
        '[JAVA 21]  --> 64T RingBuf -->',
        '[RUST CORE]    SPRT LLR Engine',
        '  linux-x64.so   : 27.4 KB',
        '  linux-arm64.so : 26.1 KB',
        '  windows-x64.dll: 26.7 KB',
      ],
    ];
    const lines = snippets[snippetIdx % snippets.length];
    lines.forEach((line, i) => {
      ctx.fillStyle = line.startsWith('//')
        ? '#93C5FD'
        : line.includes('no_std') || line.includes('RUST')
          ? '#FB923C'
          : '#E2E8F0';
      ctx.fillText(line, 12, 32 + i * 16);
    });
    const pulse = Math.floor(t * 10) % 10;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i === pulse ? '#38BDF8' : '#1E3A8A';
      ctx.fillRect(12 + i * 29, 134, 24, 6);
    }
    drawMcChrome(ctx, '#38BDF8', 'CART-2 // RUST #![no_std] JNI', '80.2KB', 1);
  }
}


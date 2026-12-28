/**
 * Real-time 256x144 HTML5 Canvas pixel-art renderer for all OLED hardware displays.
 * Pair every texture with THREE.NearestFilter for razor-sharp Minecraft aesthetics.
 */

export const SCREEN_W = 256;
export const SCREEN_H = 144;

function drawScanlinesAndFrame(
  ctx: CanvasRenderingContext2D,
  accent: string,
  headerLeft: string,
  headerRight: string
) {
  // Subtle CRT scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < SCREEN_H; y += 2) {
    ctx.fillRect(0, y, SCREEN_W, 1);
  }

  // Top status bar
  ctx.fillStyle = 'rgba(10,10,14,0.88)';
  ctx.fillRect(0, 0, SCREEN_W, 16);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 15, SCREEN_W, 1);

  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F5F0E6';
  ctx.textAlign = 'left';
  ctx.fillText(headerLeft, 6, 8);

  ctx.fillStyle = accent;
  ctx.textAlign = 'right';
  ctx.fillText(headerRight, SCREEN_W - 6, 8);

  // Corner L brackets
  ctx.fillStyle = 'rgba(245,240,230,0.28)';
  ctx.fillRect(3, 19, 8, 1);
  ctx.fillRect(3, 19, 1, 8);
  ctx.fillRect(SCREEN_W - 11, 19, 8, 1);
  ctx.fillRect(SCREEN_W - 4, 19, 1, 8);
  ctx.fillRect(3, SCREEN_H - 4, 8, 1);
  ctx.fillRect(3, SCREEN_H - 11, 1, 8);
  ctx.fillRect(SCREEN_W - 11, SCREEN_H - 4, 8, 1);
  ctx.fillRect(SCREEN_W - 4, SCREEN_H - 11, 1, 8);
}

/**
 * Chapter 1 OLED: Animated Crimson Sentinel Radar Eyes / Crosshair Scanner tracking cursor.
 */
export function drawSentinelScreen(
  ctx: CanvasRenderingContext2D,
  t: number,
  px: number,
  py: number
) {
  ctx.fillStyle = '#090304';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Subtle dark crimson grid
  ctx.fillStyle = 'rgba(220,38,38,0.08)';
  for (let x = 8; x < SCREEN_W; x += 16) ctx.fillRect(x, 16, 1, SCREEN_H - 16);
  for (let y = 24; y < SCREEN_H; y += 16) ctx.fillRect(0, y, SCREEN_W, 1);

  const cx = SCREEN_W / 2;
  const cy = SCREEN_H / 2 + 6;
  const lookX = Math.max(-18, Math.min(18, px * 20));
  const lookY = Math.max(-10, Math.min(10, -py * 12));

  // Concentric radar rings (pixel stepped circles)
  ctx.strokeStyle = 'rgba(220,38,38,0.34)';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 56, cy - 36, 112, 72);
  ctx.strokeStyle = 'rgba(220,38,38,0.18)';
  ctx.strokeRect(cx - 80, cy - 48, 160, 96);

  // Sweeping vertical scanner beam
  const scanX = Math.floor(((t * 68) % (SCREEN_W - 16)) + 8);
  ctx.fillStyle = 'rgba(220,38,38,0.16)';
  ctx.fillRect(scanX - 10, 16, 10, SCREEN_H - 28);
  ctx.fillStyle = 'rgba(239,68,68,0.55)';
  ctx.fillRect(scanX, 16, 2, SCREEN_H - 28);

  // Twin obsidian/crimson Sentinel Radar Eyes
  const drawEye = (ex: number, ey: number) => {
    // Eye socket housing
    ctx.fillStyle = '#1C0A0C';
    ctx.fillRect(Math.round(ex - 24), Math.round(ey - 12), 48, 24);
    ctx.fillStyle = '#7F1212';
    ctx.fillRect(Math.round(ex - 22), Math.round(ey - 10), 44, 20);
    // Glowing inner visor
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(Math.round(ex - 18), Math.round(ey - 6), 36, 12);
    // Tracking pupil block
    const pX = Math.round(ex + lookX * 0.65);
    const pY = Math.round(ey + lookY * 0.35);
    ctx.fillStyle = '#F5F0E6';
    ctx.fillRect(pX - 4, pY - 4, 8, 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(pX - 2, pY - 2, 4, 4);
  };

  const blink = Math.sin(t * 0.9) > 0.975 ? 0.2 : 1;
  if (blink > 0.5) {
    drawEye(cx - 38 + lookX * 0.25, cy - 6 + lookY * 0.2);
    drawEye(cx + 38 + lookX * 0.25, cy - 6 + lookY * 0.2);
  } else {
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(cx - 62 + lookX * 0.25, cy - 6, 48, 4);
    ctx.fillRect(cx + 14 + lookX * 0.25, cy - 6, 48, 4);
  }

  // Tracking crosshair diamond
  const tx = Math.round(cx + lookX * 1.6);
  const ty = Math.round(cy + lookY * 1.1);
  ctx.fillStyle = 'rgba(245,240,230,0.85)';
  ctx.fillRect(tx - 10, ty, 6, 2);
  ctx.fillRect(tx + 4, ty, 6, 2);
  ctx.fillRect(tx, ty - 10, 2, 6);
  ctx.fillRect(tx, ty + 4, 2, 6);

  // Bottom packet pulse strip
  for (let i = 0; i < 32; i++) {
    const val = Math.floor(
      (Math.sin(t * 7 + i * 0.55) * 0.5 + 0.5) * (i % 5 === 0 ? 12 : 6)
    );
    ctx.fillStyle = i % 7 === 0 ? '#F5F0E6' : '#DC2626';
    ctx.fillRect(8 + i * 7.5, SCREEN_H - 8 - val, 5, val + 2);
  }

  drawScanlinesAndFrame(ctx, '#DC2626', 'SENTINEL // 64T', 'LOCK: 0 GC');
}

/**
 * Chapter 2 OLED: 5 distinct Minecraft pixel-art combat detection visualizations.
 */
export function drawCombatScreen(
  ctx: CanvasRenderingContext2D,
  t: number,
  stepIndex: number
) {
  ctx.fillStyle = '#07090F';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Subtle floor grid horizon
  ctx.fillStyle = 'rgba(148,163,184,0.06)';
  for (let x = 0; x < SCREEN_W; x += 16) ctx.fillRect(x, 16, 1, SCREEN_H - 16);
  for (let y = 16; y < SCREEN_H; y += 16) ctx.fillRect(0, y, SCREEN_W, 1);

  if (stepIndex === 0) {
    // 1. AimA-D: Pixel duel hitbox cube, GCD cone & crimson snap-revert FLAG
    // Target player silhouette + glowing hitbox cube
    const targetX = 164 + Math.round(Math.sin(t * 2.2) * 18);
    const targetY = 58;
    // Hitbox cube
    ctx.strokeStyle = 'rgba(245,240,230,0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(targetX - 18, targetY - 14, 36, 62);
    // Pixel Steve body silhouette
    ctx.fillStyle = '#334155';
    ctx.fillRect(targetX - 8, targetY + 4, 16, 22);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(targetX - 8, targetY - 12, 16, 16);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(targetX - 8, targetY + 26, 7, 20);
    ctx.fillRect(targetX + 1, targetY + 26, 7, 20);

    // Attacker crosshair cone
    const originX = 46;
    const originY = 82;
    ctx.fillStyle = 'rgba(220,38,38,0.14)';
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(targetX - 20, targetY - 18);
    ctx.lineTo(targetX + 20, targetY + 44);
    ctx.closePath();
    ctx.fill();

    // True aim vector vs snap-revert vector
    const snap = Math.sin(t * 6.5) > 0.45;
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(targetX - 28, targetY + 26);
    ctx.stroke();

    if (snap) {
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(targetX, targetY - 4);
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(targetX - 4, targetY - 8, 8, 8);
      // Flag badge
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(10, 26, 86, 16);
      ctx.fillStyle = '#F5F0E6';
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('SNAP-REV FLAG', 15, 34);
    }

    // Euclidean GCD matrix corner plot
    ctx.fillStyle = 'rgba(15,23,42,0.9)';
    ctx.fillRect(10, 88, 96, 44);
    ctx.strokeStyle = 'rgba(245,240,230,0.2)';
    ctx.strokeRect(10, 88, 96, 44);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '8px "JetBrains Mono", monospace';
    ctx.fillText('GCD 0.0082', 16, 98);
    for (let i = 0; i < 12; i++) {
      const gx = 16 + i * 7;
      const gy = 122 - Math.round((Math.sin(t * 5 + i) * 0.5 + 0.5) * 16);
      ctx.fillStyle = i > 8 && snap ? '#DC2626' : '#F5F0E6';
      ctx.fillRect(gx, gy, 4, 4);
    }

    drawScanlinesAndFrame(ctx, '#DC2626', 'AimA-D // 64T', snap ? 'ALERT' : 'SCAN');
  } else if (stepIndex === 1) {
    // 2. CrystalAuraA: Obsidian block + rotating End Crystal + ping ring + hotbar wave
    const cx = 128;
    const obsY = 92;
    // Pixel Obsidian block (Minecraft texture palette)
    ctx.fillStyle = '#181026';
    ctx.fillRect(cx - 20, obsY, 40, 28);
    ctx.fillStyle = '#2E1E4A';
    ctx.fillRect(cx - 16, obsY + 4, 10, 8);
    ctx.fillRect(cx + 4, obsY + 12, 12, 10);
    ctx.fillStyle = '#0D0716';
    ctx.fillRect(cx - 4, obsY + 16, 8, 8);
    ctx.strokeStyle = '#6B7280';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 20, obsY, 40, 28);

    // Expanding ping-compensated spawn-to-attack ring
    const ring = ((t * 1.4) % 1) * 56;
    ctx.strokeStyle = `rgba(220,38,38,${(1 - ring / 56).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, 62, ring + 10, 0, Math.PI * 2);
    ctx.stroke();

    // Floating rotating End Crystal diamond
    const bob = Math.round(Math.sin(t * 4) * 5);
    const spinW = Math.max(6, Math.round(Math.abs(Math.cos(t * 3.1)) * 18));
    ctx.fillStyle = '#E11D48';
    ctx.fillRect(cx - spinW / 2, 48 + bob, spinW, 24);
    ctx.fillStyle = '#FDA4AF';
    ctx.fillRect(cx - spinW / 4, 52 + bob, Math.max(2, spinW / 2), 16);
    ctx.strokeStyle = '#F5F0E6';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 13, 45 + bob, 26, 30);

    // Cadence wave on left
    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.fillRect(8, 30, 64, 58);
    ctx.strokeStyle = 'rgba(245,240,230,0.2)';
    ctx.strokeRect(8, 30, 64, 58);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '8px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SPAWN->HIT', 12, 40);
    ctx.fillStyle = '#34D399';
    ctx.fillText('18ms COMP', 12, 52);
    ctx.fillStyle = '#DC2626';
    ctx.fillText('SWING 0.04', 12, 66);
    ctx.fillText('CADENCE!', 12, 78);

    // Hotbar place-break slot cadence bottom
    for (let s = 0; s < 5; s++) {
      const hx = 178 + s * 14;
      const activeSlot = Math.floor(t * 7) % 5 === s;
      ctx.fillStyle = activeSlot ? '#DC2626' : '#1E293B';
      ctx.fillRect(hx, 120, 12, 12);
      ctx.strokeStyle = '#94A3B8';
      ctx.strokeRect(hx, 120, 12, 12);
    }
    // Hotbar waveform
    ctx.strokeStyle = '#F5F0E6';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x < 72; x += 6) {
      const y = 66 + (Math.floor(x / 6 + t * 8) % 2 === 0 ? -10 : 10);
      if (x === 0) ctx.moveTo(176 + x, y);
      else ctx.lineTo(176 + x, y);
    }
    ctx.stroke();

    drawScanlinesAndFrame(ctx, '#DC2626', 'CrystalAuraA', 'PING COMP');
  } else if (stepIndex === 2) {
    // 3. MaceSwapA: 1.21+ falling Mace smash arc & swap timing variance
    // Fall height block ruler
    for (let b = 0; b < 6; b++) {
      const by = 28 + b * 16;
      ctx.fillStyle = b % 2 === 0 ? '#475569' : '#334155';
      ctx.fillRect(14, by, 8, 12);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '7px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${(6 - b) * 2}B`, 26, by + 6);
    }

    const cycle = (t * 0.9) % 1;
    const maceY = Math.round(28 + cycle * cycle * 74);
    const maceX = Math.round(78 + cycle * 60);

    // Falling smash trajectory arc
    ctx.strokeStyle = 'rgba(220,38,38,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) {
      const u = (i / 14) * cycle;
      const ax = 78 + u * 60;
      const ay = 28 + u * u * 74;
      if (i === 0) ctx.moveTo(ax, ay);
      else ctx.lineTo(ax, ay);
    }
    ctx.stroke();

    // Pixel Mace head (1.21 heavy core steel)
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(maceX - 8, maceY - 8, 16, 12);
    ctx.fillStyle = '#F5F0E6';
    ctx.fillRect(maceX - 6, maceY - 6, 6, 4);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(maceX - 2, maceY + 4, 4, 14);

    // Impact shockwave when reaching target
    if (cycle > 0.78) {
      const imp = ((cycle - 0.78) / 0.22) * 34;
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2;
      ctx.strokeRect(138 - imp, 108 - imp / 3, imp * 2, 12);
    }
    // Ground obsidian floor
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(54, 118, 114, 12);

    // Right side swap timing variance bars
    ctx.fillStyle = 'rgba(15,23,42,0.88)';
    ctx.fillRect(178, 28, 70, 102);
    ctx.strokeStyle = 'rgba(245,240,230,0.2)';
    ctx.strokeRect(178, 28, 70, 102);
    ctx.fillStyle = '#F5F0E6';
    ctx.font = '8px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SWAP Δ ms', 184, 40);
    for (let i = 0; i < 6; i++) {
      const h = 30 + Math.round(Math.sin(t * 2 + i * 0.2) * 3);
      ctx.fillStyle = i >= 3 ? '#DC2626' : '#34D399';
      ctx.fillRect(184 + i * 10, 108 - h, 7, h);
    }
    ctx.fillStyle = '#DC2626';
    ctx.fillText('VAR 0.8ms', 184, 120);

    drawScanlinesAndFrame(ctx, '#DC2626', 'MaceSwapA // 1.21', 'FALL-SMASH');
  } else if (stepIndex === 3) {
    // 4. ReachA / HitboxA / WallHitA: 2-tick crouch/stand eye height & 3.00b wall occlusion
    const isCrouch = Math.floor(t * 1.4) % 2 === 1;
    const eyeY = isCrouch ? 66 : 52;

    // Attacker
    ctx.fillStyle = '#475569';
    ctx.fillRect(28, eyeY, 16, isCrouch ? 48 : 62);
    ctx.fillStyle = '#F5F0E6';
    ctx.fillRect(38, eyeY + 4, 4, 4); // eye pixel

    // Wall block occluding ray
    const wallX = 118;
    ctx.fillStyle = '#334155';
    ctx.fillRect(wallX, 34, 24, 80);
    ctx.strokeStyle = '#94A3B8';
    ctx.strokeRect(wallX, 34, 24, 80);
    for (let y = 34; y < 114; y += 16) {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(wallX + 2, y + 2, 20, 2);
    }

    // Target beyond wall
    ctx.fillStyle = '#7F1212';
    ctx.fillRect(198, 52, 18, 62);
    ctx.strokeStyle = '#DC2626';
    ctx.strokeRect(196, 50, 22, 66);

    // Raycast line stopping at wall (occlusion) vs ghost breach dashed
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(42, eyeY + 6);
    ctx.lineTo(wallX, eyeY + 12);
    ctx.stroke();

    ctx.strokeStyle = '#DC2626';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(wallX, eyeY + 12);
    ctx.lineTo(198, 68);
    ctx.stroke();
    ctx.setLineDash([]);

    // WallHit crimson X marker
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(wallX - 4, eyeY + 8, 8, 8);
    ctx.fillStyle = '#F5F0E6';
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('WALLHIT', wallX + 12, 26);

    // Bottom 3.00b reach caliper ruler
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(42, 124, 156, 2);
    ctx.fillRect(42, 118, 2, 12);
    ctx.fillRect(198, 118, 2, 12);
    ctx.fillStyle = '#F5F0E6';
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.fillText(isCrouch ? 'POSE: CROUCH (2T) • 3.00b LIM' : 'POSE: STAND (2T) • 3.00b LIM', 128, 136);

    drawScanlinesAndFrame(ctx, '#DC2626', 'Reach / Hitbox / Wall', '3.00b');
  } else {
    // 5. AutoClickerA / AutoTotemA: CPS histogram Butterfly Exempt vs Uniform RNG Alert
    const bars = 20;
    const baseY = 114;
    for (let i = 0; i < bars; i++) {
      const bx = 12 + i * 11.5;
      const isRight = i >= 10;
      const h = isRight
        ? 44 + Math.round(Math.sin(t * 10 + i * 0.2) * 3) // flat uniform RNG
        : 12 + Math.round((Math.sin(i * 0.72 + t * 1.5) * 0.5 + 0.5) * 48); // organic butterfly/drag
      ctx.fillStyle = isRight ? '#DC2626' : '#22C55E';
      ctx.fillRect(bx, baseY - h, 8, h);
    }

    // Center divider
    ctx.fillStyle = 'rgba(245,240,230,0.28)';
    ctx.fillRect(126, 24, 1, 96);

    // Top labels
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#22C55E';
    ctx.fillText('BUTTERFLY: EXEMPT', 12, 32);
    ctx.fillStyle = '#DC2626';
    ctx.fillText('UNIFORM RNG: ALERT', 134, 32);

    // Offhand totem & shield guard footer bar
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(12, 120, 232, 18);
    ctx.strokeStyle = 'rgba(34,197,94,0.45)';
    ctx.strokeRect(12, 120, 232, 18);
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('OFFHAND TOTEM GUARD: ON   SHIELD: ON', 18, 130);

    drawScanlinesAndFrame(ctx, '#DC2626', 'Click / Totem / Guard', 'RNG CHK');
  }
}

/**
 * Chapter 3 OLED: Native Core diagnostics, SPRT curve, 3-OS binary loader, Layer 7 OBF, /vniac doctor.
 */
export function drawNativeScreen(
  ctx: CanvasRenderingContext2D,
  t: number,
  stepIndex: number,
  faderValue: number
) {
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  ctx.fillStyle = 'rgba(59,130,246,0.08)';
  for (let x = 0; x < SCREEN_W; x += 16) ctx.fillRect(x, 16, 1, SCREEN_H - 16);
  for (let y = 16; y < SCREEN_H; y += 16) ctx.fillRect(0, y, SCREEN_W, 1);

  ctx.textAlign = 'left';
  ctx.font = 'bold 9px "JetBrains Mono", monospace';

  if (stepIndex === 0) {
    // 5-Layer stack diagram pulse
    const layers = ['01 SHELL', '02 BUS', '03 PCB RUST', '04 FAN 3-OS', '05 CHASSIS'];
    layers.forEach((lbl, i) => {
      const ly = 26 + i * 21;
      const active = Math.floor(t * 2.5) % 5 === i;
      ctx.fillStyle = active ? '#1D4ED8' : '#0F172A';
      ctx.fillRect(14, ly, 118, 16);
      ctx.strokeStyle = active ? '#93C5FD' : '#334155';
      ctx.strokeRect(14, ly, 118, 16);
      ctx.fillStyle = active ? '#FFFFFF' : '#94A3B8';
      ctx.fillText(lbl, 22, ly + 8);
    });
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('#![no_std]', 150, 44);
    ctx.fillStyle = '#60A5FA';
    ctx.fillText('RUST / JNI', 150, 62);
    ctx.fillStyle = '#34D399';
    ctx.fillText('80.2 KB BIN', 150, 82);
    ctx.fillStyle = '#DC2626';
    ctx.fillText('ZERO-GC OK', 150, 102);
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('L7 STRIPPED', 150, 122);
    drawScanlinesAndFrame(ctx, '#3B82F6', 'NATIVE CORE // 5L', 'EXPLODED');
  } else if (stepIndex === 1) {
    // SPRT curve reacting to faderValue (1X..4X)
    const mult = (1 + faderValue * 3).toFixed(1);
    const threshY = Math.round(92 - faderValue * 46);
    ctx.strokeStyle = '#DC2626';
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(14, threshY);
    ctx.lineTo(242, threshY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#60A5FA';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= 224; x += 6) {
      const wave =
        Math.sin(x * 0.045 + t * 2.5) * 14 +
        (x / 224) * (28 + faderValue * 34);
      const y = 122 - wave;
      if (x === 0) ctx.moveTo(16 + x, y);
      else ctx.lineTo(16 + x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#F5F0E6';
    ctx.fillText(`SPRT MULT: ${mult}X`, 16, 30);
    ctx.fillStyle = '#34D399';
    ctx.fillText('FALSE-FLAG: LOW', 132, 30);
    ctx.fillStyle = '#DC2626';
    ctx.fillText('THRESHOLD H1', 16, threshY - 7);
    drawScanlinesAndFrame(ctx, '#3B82F6', 'SPRT ENGINE', `${mult}X`);
  } else if (stepIndex === 2) {
    // 3-OS Embedded loader
    const bins = [
      { os: 'linux-x64.so', kb: '27.4 KB', on: true },
      { os: 'linux-arm64.so', kb: '26.1 KB', on: Math.sin(t * 2) > -0.8 },
      { os: 'windows-x64.dll', kb: '26.7 KB', on: true },
    ];
    bins.forEach((b, i) => {
      const by = 30 + i * 28;
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(14, by, 228, 22);
      ctx.strokeStyle = '#3B82F6';
      ctx.strokeRect(14, by, 228, 22);
      ctx.fillStyle = '#34D399';
      ctx.fillText('OK', 22, by + 11);
      ctx.fillStyle = '#F5F0E6';
      ctx.fillText(b.os, 48, by + 11);
      ctx.fillStyle = '#93C5FD';
      ctx.textAlign = 'right';
      ctx.fillText(b.kb, 232, by + 11);
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('1 JAR EMBEDDED • ZERO RUST SETUP', 14, 126);
    drawScanlinesAndFrame(ctx, '#3B82F6', 'MULTI-OS LOADER', '80.2 KB');
  } else if (stepIndex === 3) {
    // Layer 7 OBF / RegisterNatives
    ctx.fillStyle = '#34D399';
    ctx.fillText('REGISTERNATIVES : ENFORCED', 14, 34);
    ctx.fillStyle = '#60A5FA';
    ctx.fillText('SYMBOL TABLE    : STRIPPED', 14, 52);
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('ANTI-TAMPER     : VERIFIED', 14, 70);
    ctx.fillStyle = '#DC2626';
    ctx.fillText('JAVA FALLBACK   : NONE', 14, 88);

    // Animated hex signature ribbon
    const hex = '7F 45 4C 46 02 01 01 00 DE AD BE EF 80 2C 00';
    const shift = Math.floor(t * 20) % 24;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(14, 102, 228, 26);
    ctx.strokeStyle = 'rgba(220,38,38,0.5)';
    ctx.strokeRect(14, 102, 228, 26);
    ctx.fillStyle = 'rgba(245,240,230,0.65)';
    ctx.fillText(hex.slice(shift % 6) + ' 0F', 20, 115);

    drawScanlinesAndFrame(ctx, '#DC2626', 'LAYER 7 OBF', 'SEALED');
  } else {
    // /vniac doctor terminal output
    ctx.fillStyle = '#60A5FA';
    ctx.fillText('> /vniac doctor', 12, 32);
    ctx.fillStyle = '#22C55E';
    ctx.fillText('[OK] Core Rust/JNI 80.2 KB loaded', 12, 52);
    ctx.fillText('[OK] Paper/Folia 1.21.11+ Java 21', 12, 68);
    ctx.fillText('[OK] Zero-GC 64T hot path active', 12, 84);
    ctx.fillStyle = '#FBBF24';
    ctx.fillText('[AUTO] GrimAC found -> VelocityA OFF', 12, 100);
    ctx.fillStyle = '#F5F0E6';
    ctx.fillText('STATUS: PROTECTED (0 FALSE-FLAG)', 12, 122);
    drawScanlinesAndFrame(ctx, '#22C55E', '/vniac doctor', 'PASS');
  }
}

import * as THREE from 'three';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SharedTexturePack {
  grainBump: THREE.CanvasTexture;
  grainRoughness: THREE.CanvasTexture;
  knurlBump: THREE.CanvasTexture;
  copperBrushBump: THREE.CanvasTexture;
  pcbMap: THREE.CanvasTexture;
  backplaneMap: THREE.CanvasTexture;
  rearPlaqueMap: THREE.CanvasTexture;
  dispose: () => void;
}

let cachedPack: SharedTexturePack | null = null;

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function buildGrainTextures(): {
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 256;
  const [bCanvas, bCtx] = createCanvas(size, size);
  const [rCanvas, rCtx] = createCanvas(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const rand = mulberry32(4219);

  for (let y = 0; y < size; y++) {
    const brushBias = (rand() - 0.5) * 14;
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const fine = (rand() - 0.5) * 68;
      const speckle = rand() > 0.992 ? 32 : rand() < 0.008 ? -28 : 0;
      const bVal = Math.max(0, Math.min(255, 128 + fine + brushBias * 0.35 + speckle));
      // Roughness variation for satin powder-coated obsidian aluminum (approx 0.42–0.64)
      const rVal = Math.max(85, Math.min(185, 134 + fine * 0.55 - speckle * 0.4));

      bImg.data[i] = bVal;
      bImg.data[i + 1] = bVal;
      bImg.data[i + 2] = bVal;
      bImg.data[i + 3] = 255;

      rImg.data[i] = rVal;
      rImg.data[i + 1] = rVal;
      rImg.data[i + 2] = rVal;
      rImg.data[i + 3] = 255;
    }
  }

  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    bump: finalizeTexture(bCanvas, 2, 2, false),
    roughness: finalizeTexture(rCanvas, 2, 2, false),
  };
}

function buildKnurlTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 64);
  ctx.fillStyle = '#404040';
  ctx.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 4) {
    const grad = ctx.createLinearGradient(x, 0, x + 4, 0);
    grad.addColorStop(0, '#181818');
    grad.addColorStop(0.45, '#f0f0f0');
    grad.addColorStop(0.55, '#dcdcdc');
    grad.addColorStop(1, '#181818');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 4, 64);
  }
  return finalizeTexture(canvas, 2, 1, false);
}

function buildCopperBrushTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  const rand = mulberry32(9901);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = Math.floor(110 + (rand() - 0.5) * 44);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  return finalizeTexture(canvas, 2, 2, false);
}

function buildPcbTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 320);
  // Deep industrial cobalt solder mask
  ctx.fillStyle = '#0B224B';
  ctx.fillRect(0, 0, 512, 320);

  // Subtle fiberglass weave grid
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 0; y < 320; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Outer perimeter ground pour hairline
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, 488, 296);

  // Gold/copper differential PCB trace buses radiating from center die
  const drawTrace = (pts: [number, number][], color = '#CFA14F', w = 2.2) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();
    // End vias
    const last = pts[pts.length - 1];
    ctx.fillStyle = '#E6C677';
    ctx.beginPath();
    ctx.arc(last[0], last[1], 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#071329';
    ctx.beginPath();
    ctx.arc(last[0], last[1], 1.4, 0, Math.PI * 2);
    ctx.fill();
  };

  for (let i = 0; i < 8; i++) {
    const oy = 112 + i * 14;
    drawTrace(
      [
        [190, oy],
        [120 - (i % 3) * 14, oy],
        [80 - (i % 3) * 10, oy + (i < 4 ? -36 : 36)],
        [44, oy + (i < 4 ? -36 : 36)],
      ],
      i % 2 === 0 ? '#D4A853' : '#2563EB',
      2
    );
    drawTrace(
      [
        [322, oy],
        [392 + (i % 3) * 12, oy],
        [428 + (i % 3) * 8, oy + (i < 4 ? -30 : 30)],
        [468, oy + (i < 4 ? -30 : 30)],
      ],
      i % 2 === 0 ? '#D4A853' : '#3B82F6',
      2
    );
  }

  for (let i = 0; i < 7; i++) {
    const ox = 205 + i * 17;
    drawTrace([
      [ox, 95],
      [ox, 58 - (i % 2) * 10],
      [ox + (i - 3) * 14, 34],
    ]);
    drawTrace([
      [ox, 225],
      [ox, 260 + (i % 2) * 10],
      [ox + (i - 3) * 14, 286],
    ]);
  }

  // Gold edge connector fingers on bottom edge
  for (let x = 140; x < 372; x += 14) {
    ctx.fillStyle = '#D9B15E';
    ctx.fillRect(x, 300, 8, 16);
  }

  // Silkscreen markings
  ctx.fillStyle = 'rgba(245, 240, 230, 0.78)';
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.fillText('VNIAC MAINBOARD REV 2.2', 24, 32);
  ctx.fillText('ZERO-GC RING_64T', 350, 32);
  ctx.fillText('PACKET_IN -> JNI_REG', 24, 294);
  ctx.fillText('LAYER7_OBF • 80.2KB', 348, 294);
  ctx.fillStyle = 'rgba(220, 38, 38, 0.9)';
  ctx.fillText('NO_STD_RUST', 24, 164);
  ctx.fillText('SPRT_ENGINE', 402, 164);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function buildBackplaneTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 320);
  ctx.fillStyle = '#12080A';
  ctx.fillRect(0, 0, 512, 320);

  // Redstone bus matrix grid
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.34)';
  ctx.lineWidth = 1.5;
  for (let x = 16; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 16; y < 320; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Highlighted glowing redstone buses
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 464, 272);
  ctx.beginPath();
  ctx.moveTo(24, 160);
  ctx.lineTo(488, 160);
  ctx.stroke();

  // Ring buffer cell indicator blocks
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#DC2626' : '#7F1212';
    ctx.fillRect(46 + i * 26.5, 134, 18, 18);
    ctx.fillRect(46 + i * 26.5, 168, 18, 18);
  }

  ctx.fillStyle = '#F5F0E6';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText('PACKETEVENTS TELEMETRY BACKPLANE', 36, 56);
  ctx.fillStyle = '#F87171';
  ctx.font = 'bold 12px "JetBrains Mono", monospace';
  ctx.fillText('64-TICK ZERO-GC RING BUFFER', 36, 280);
  ctx.fillText('BUS ACTIVE', 392, 280);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildRearPlaqueTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 160);
  ctx.fillStyle = '#181A22';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = 'rgba(245,240,230,0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 144);

  // Corner screw indicators
  const corners = [
    [24, 24],
    [488, 24],
    [24, 136],
    [488, 136],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = '#0A0A0C';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6B7280';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.fillStyle = '#F5F0E6';
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VNIAC v2.2.0 — NATIVE CORE', 256, 70);

  ctx.fillStyle = '#9CA3AF';
  ctx.font = '14px "JetBrains Mono", monospace';
  ctx.fillText('RUST #![no_std] • JNI • REGISTERNATIVES • 80.2 KB', 256, 102);

  ctx.fillStyle = '#DC2626';
  ctx.fillRect(156, 118, 200, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function getSharedTexturePack(): SharedTexturePack {
  if (cachedPack) return cachedPack;
  const grain = buildGrainTextures();
  const knurlBump = buildKnurlTexture();
  const copperBrushBump = buildCopperBrushTexture();
  const pcbMap = buildPcbTexture();
  const backplaneMap = buildBackplaneTexture();
  const rearPlaqueMap = buildRearPlaqueTexture();

  cachedPack = {
    grainBump: grain.bump,
    grainRoughness: grain.roughness,
    knurlBump,
    copperBrushBump,
    pcbMap,
    backplaneMap,
    rearPlaqueMap,
    dispose: () => {
      grain.bump.dispose();
      grain.roughness.dispose();
      knurlBump.dispose();
      copperBrushBump.dispose();
      pcbMap.dispose();
      backplaneMap.dispose();
      rearPlaqueMap.dispose();
      cachedPack = null;
    },
  };
  return cachedPack;
}

/**
 * Generates crisp silkscreen faceplate decals for each hardware enclosure.
 */
export function createFaceplateLabelTexture(
  width: number,
  height: number,
  bgColor: string,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(width, height);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a recessed hardware LED dot-matrix texture (`0 GC`, `v2.2`, `80KB`) with pixel crispness.
 */
export function createDotMatrixDisplayTexture(
  text: string,
  fgColor = '#F5F0E6',
  bgColor = '#050507',
  accentBar = false
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(160, 56);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 160, 56);

  // Subtle unlit LED matrix dots
  ctx.fillStyle = 'rgba(245, 240, 230, 0.06)';
  for (let y = 6; y < 52; y += 6) {
    for (let x = 6; x < 156; x += 6) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Render crisp dot text via offscreen bitmap mask
  const [, mCtx] = createCanvas(160, 56);
  mCtx.fillStyle = '#000';
  mCtx.fillRect(0, 0, 160, 56);
  mCtx.fillStyle = '#fff';
  mCtx.font = 'bold 30px "JetBrains Mono", monospace';
  mCtx.textAlign = 'center';
  mCtx.textBaseline = 'middle';
  mCtx.fillText(text, 80, 29);
  const img = mCtx.getImageData(0, 0, 160, 56).data;

  for (let y = 6; y < 52; y += 6) {
    for (let x = 6; x < 156; x += 6) {
      const idx = (y * 160 + x) * 4;
      if (img[idx] > 110) {
        ctx.fillStyle = fgColor;
        ctx.shadowColor = fgColor;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(x, y, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.shadowBlur = 0;

  if (accentBar) {
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(10, 49, 140, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a crisp extruded rounded bezel cavity material/geometry helper using simple bevel specs.
 */
export function createMetalChipTexture(
  title: string,
  subtitle: string
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#111217';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(212, 168, 83, 0.72)';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 228, 228);

  // Corner pin-1 dot
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.arc(38, 38, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F5F0E6';
  ctx.font = 'bold 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 122);

  ctx.fillStyle = '#CFA14F';
  ctx.font = 'bold 21px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 128, 158);

  ctx.fillStyle = '#6B7280';
  ctx.font = '14px "JetBrains Mono", monospace';
  ctx.fillText('VNIAC • L7 OBF', 128, 206);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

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

export interface PbrMapSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface SharedTexturePack {
  obsidian: PbrMapSet;
  blackstone: PbrMapSet;
  netherite: PbrMapSet;
  copper: PbrMapSet;
  emerald: PbrMapSet;
  sandstone: PbrMapSet;
  knurlBump: THREE.CanvasTexture;
  pcbMap: THREE.CanvasTexture;
  pcbBump: THREE.CanvasTexture;
  backplaneMap: THREE.CanvasTexture;
  backplaneEmissive: THREE.CanvasTexture;
  rearPlaqueMap: THREE.CanvasTexture;
  dispose: () => void;
}

let cachedPack: SharedTexturePack | null = null;

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

function finalizePixelTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 32x32 Chiseled Obsidian pixel-art PBR set (lifted indigo-obsidian highlights so studio light
 * reveals every Minecraft texel & carved border groove instead of crushing into pure black).
 */
function buildObsidianPbr(): PbrMapSet {
  const size = 32;
  const [mC, m] = createCanvas(size, size);
  const [bC, b] = createCanvas(size, size);
  const [rC, r] = createCanvas(size, size);
  const rand = mulberry32(1337);

  const palette = [
    '#141020',
    '#1B162B',
    '#231C36',
    '#2C2344',
    '#372C54',
    '#433663',
    '#171422',
  ];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const borderDist = Math.min(x, y, size - 1 - x, size - 1 - y);
      const isOuterGroove = borderDist === 0;
      const isChiselRing = borderDist === 3 || (borderDist === 8 && (x + y) % 2 === 0);
      const isHighlight = borderDist === 1 || borderDist === 2;

      let colIdx = Math.floor(rand() * palette.length);
      if (rand() > 0.86) colIdx = 5;
      else if (rand() < 0.2) colIdx = 0;

      // Diagonal crystal vein glint characteristic of Minecraft Obsidian
      if ((x + y * 2) % 17 === 0 || (x - y + 32) % 19 === 0) {
        colIdx = Math.min(5, colIdx + 2);
      }

      let color = palette[colIdx];
      let bumpVal = 120 + colIdx * 16;
      let roughVal = 110 + (6 - colIdx) * 18;

      if (isOuterGroove) {
        color = '#0B0812';
        bumpVal = 24;
        roughVal = 215;
      } else if (isChiselRing) {
        color = '#120E1D';
        bumpVal = 48;
        roughVal = 185;
      } else if (isHighlight) {
        color = x < 4 || y < 4 ? '#4B3E70' : '#2E2546';
        bumpVal = 198;
        roughVal = 82;
      }

      m.fillStyle = color;
      m.fillRect(x, y, 1, 1);
      b.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
      b.fillRect(x, y, 1, 1);
      r.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      r.fillRect(x, y, 1, 1);
    }
  }

  return {
    map: finalizePixelTex(mC, 2, 2, true),
    bumpMap: finalizePixelTex(bC, 2, 2, false),
    roughnessMap: finalizePixelTex(rC, 2, 2, false),
  };
}

/**
 * 32x32 Polished Blackstone pixel-art PBR set for heavy industrial chassis faces.
 */
function buildBlackstonePbr(): PbrMapSet {
  const size = 32;
  const [mC, m] = createCanvas(size, size);
  const [bC, b] = createCanvas(size, size);
  const [rC, r] = createCanvas(size, size);
  const rand = mulberry32(4099);

  const tones = ['#232630', '#2B2F3B', '#333846', '#3C4252', '#474E61', '#1D2028'];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const mortar = y === 0 || y === 16 || (y < 16 ? x === 0 || x === 16 : x === 8 || x === 24);
      const topBevel = y === 1 || y === 17;
      const sideBevel = y < 16 ? x === 1 || x === 17 : x === 9 || x === 25;

      let idx = Math.floor(rand() * 5);
      if (rand() > 0.88) idx = 4;
      let color = tones[idx];
      let bump = 128 + idx * 14;
      let rough = 126 + (4 - idx) * 14;

      if (mortar) {
        color = '#14161D';
        bump = 32;
        rough = 215;
      } else if (topBevel || sideBevel) {
        color = '#535B70';
        bump = 210;
        rough = 92;
      }

      m.fillStyle = color;
      m.fillRect(x, y, 1, 1);
      b.fillStyle = `rgb(${bump},${bump},${bump})`;
      b.fillRect(x, y, 1, 1);
      r.fillStyle = `rgb(${rough},${rough},${rough})`;
      r.fillRect(x, y, 1, 1);
    }
  }

  return {
    map: finalizePixelTex(mC, 3, 2, true),
    bumpMap: finalizePixelTex(bC, 3, 2, false),
    roughnessMap: finalizePixelTex(rC, 3, 2, false),
  };
}

/**
 * 32x32 Brushed Netherite metallic pixel-art PBR set for bezels, rails, screws & levers.
 */
function buildNetheritePbr(): PbrMapSet {
  const size = 32;
  const [mC, m] = createCanvas(size, size);
  const [bC, b] = createCanvas(size, size);
  const [rC, r] = createCanvas(size, size);
  const rand = mulberry32(7717);

  for (let y = 0; y < size; y++) {
    const streak = (rand() - 0.5) * 18;
    for (let x = 0; x < size; x++) {
      const n = (rand() - 0.5) * 26 + streak;
      const baseR = Math.max(48, Math.min(130, 82 + n));
      const baseG = Math.max(46, Math.min(126, 78 + n));
      const baseB = Math.max(54, Math.min(140, 88 + n));

      // Subtle darker horizontal seam / rivet edge
      const seam = y === 0 || y === 31;
      const bump = seam ? 55 : Math.max(95, Math.min(210, 145 + n * 1.4));
      const rough = seam ? 160 : Math.max(48, Math.min(110, 72 - n * 0.6));

      m.fillStyle = seam
        ? '#312E36'
        : `rgb(${Math.round(baseR)},${Math.round(baseG)},${Math.round(baseB)})`;
      m.fillRect(x, y, 1, 1);
      b.fillStyle = `rgb(${Math.round(bump)},${Math.round(bump)},${Math.round(bump)})`;
      b.fillRect(x, y, 1, 1);
      r.fillStyle = `rgb(${Math.round(rough)},${Math.round(rough)},${Math.round(rough)})`;
      r.fillRect(x, y, 1, 1);
    }
  }

  return {
    map: finalizePixelTex(mC, 2, 2, true),
    bumpMap: finalizePixelTex(bC, 2, 2, false),
    roughnessMap: finalizePixelTex(rC, 2, 2, false),
  };
}

/**
 * 32x32 Authentic Minecraft Cut Copper tile PBR set with oxidized patina edge specks.
 */
function buildCopperPbr(): PbrMapSet {
  const size = 32;
  const [mC, m] = createCanvas(size, size);
  const [bC, b] = createCanvas(size, size);
  const [rC, r] = createCanvas(size, size);
  const rand = mulberry32(5521);

  const tones = ['#B4532A', '#C86D2D', '#D97E3C', '#E49456', '#9C4420'];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tx = x % 16;
      const ty = y % 16;
      const seam = tx === 0 || ty === 0;
      const highlight = tx === 1 || ty === 1;
      const patina = (tx === 2 || ty === 14) && rand() > 0.72;
      const bolt =
        (tx === 3 && ty === 3) ||
        (tx === 12 && ty === 3) ||
        (tx === 3 && ty === 12) ||
        (tx === 12 && ty === 12);

      let color = tones[Math.floor(rand() * 4)];
      let bump = 135 + Math.floor(rand() * 35);
      let rough = 68 + Math.floor(rand() * 36);

      if (seam) {
        color = '#6E2D13';
        bump = 35;
        rough = 190;
      } else if (highlight) {
        color = '#EDA66D';
        bump = 205;
        rough = 52;
      } else if (patina) {
        color = '#5FA390';
        bump = 110;
        rough = 150;
      } else if (bolt) {
        color = '#873A1B';
        bump = 225;
        rough = 74;
      }

      m.fillStyle = color;
      m.fillRect(x, y, 1, 1);
      b.fillStyle = `rgb(${bump},${bump},${bump})`;
      b.fillRect(x, y, 1, 1);
      r.fillStyle = `rgb(${rough},${rough},${rough})`;
      r.fillRect(x, y, 1, 1);
    }
  }

  return {
    map: finalizePixelTex(mC, 3, 2, true),
    bumpMap: finalizePixelTex(bC, 3, 2, false),
    roughnessMap: finalizePixelTex(rC, 3, 2, false),
  };
}

function buildKnurlTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 64);
  ctx.fillStyle = '#404040';
  ctx.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 4) {
    const grad = ctx.createLinearGradient(x, 0, x + 4, 0);
    grad.addColorStop(0, '#101010');
    grad.addColorStop(0.5, '#f5f5f5');
    grad.addColorStop(1, '#101010');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 4, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.needsUpdate = true;
  return tex;
}

function buildPcbMaps(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [canvas, ctx] = createCanvas(512, 320);
  const [bCanvas, bCtx] = createCanvas(512, 320);

  // Rich industrial dark-blue solder mask
  ctx.fillStyle = '#0D295B';
  ctx.fillRect(0, 0, 512, 320);
  bCtx.fillStyle = '#606060';
  bCtx.fillRect(0, 0, 512, 320);

  // Subtle Minecraft pixel fiberglass grid
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let x = 0; x < 512; x += 16) ctx.fillRect(x, 0, 1, 320);
  for (let y = 0; y < 320; y += 16) ctx.fillRect(0, y, 512, 1);

  // Perimeter gold ground plane border
  ctx.strokeStyle = '#E0B45A';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 300);
  bCtx.strokeStyle = '#D8D8D8';
  bCtx.lineWidth = 4;
  bCtx.strokeRect(10, 10, 492, 300);

  const trace = (pts: [number, number][], color: string, width = 3) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();

    bCtx.strokeStyle = '#E8E8E8';
    bCtx.lineWidth = width;
    bCtx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? bCtx.moveTo(px, py) : bCtx.lineTo(px, py)));
    bCtx.stroke();

    const last = pts[pts.length - 1];
    ctx.fillStyle = '#F3D27A';
    ctx.beginPath();
    ctx.arc(last[0], last[1], 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#091B3D';
    ctx.beginPath();
    ctx.arc(last[0], last[1], 1.8, 0, Math.PI * 2);
    ctx.fill();
  };

  for (let i = 0; i < 8; i++) {
    const oy = 104 + i * 16;
    trace(
      [
        [188, oy],
        [124 - (i % 3) * 14, oy],
        [84 - (i % 3) * 10, oy + (i < 4 ? -40 : 40)],
        [36, oy + (i < 4 ? -40 : 40)],
      ],
      i % 2 === 0 ? '#E0B45A' : '#3B82F6',
      2.6
    );
    trace(
      [
        [324, oy],
        [388 + (i % 3) * 12, oy],
        [428 + (i % 3) * 10, oy + (i < 4 ? -34 : 34)],
        [474, oy + (i < 4 ? -34 : 34)],
      ],
      i % 2 === 0 ? '#E0B45A' : '#DC2626',
      2.6
    );
  }

  for (let i = 0; i < 7; i++) {
    const ox = 204 + i * 17;
    trace(
      [
        [ox, 92],
        [ox, 52 - (i % 2) * 10],
        [ox + (i - 3) * 14, 30],
      ],
      '#E0B45A',
      2.4
    );
    trace(
      [
        [ox, 228],
        [ox, 268 + (i % 2) * 8],
        [ox + (i - 3) * 14, 290],
      ],
      '#60A5FA',
      2.4
    );
  }

  // Gold edge connector fingers bottom
  for (let x = 132; x < 380; x += 14) {
    ctx.fillStyle = '#E8BE63';
    ctx.fillRect(x, 298, 9, 18);
  }

  // Crisp silkscreen text
  ctx.fillStyle = '#F5F0E6';
  ctx.font = 'bold 12px "JetBrains Mono", monospace';
  ctx.fillText('VNIAC MAINBOARD // REV 2.2', 24, 30);
  ctx.fillText('ZERO-GC RING_64T', 348, 30);
  ctx.fillText('PACKET_IN -> JNI_REG', 24, 294);
  ctx.fillText('L7_OBF • 80.2 KB', 356, 294);
  ctx.fillStyle = '#F87171';
  ctx.fillText('NO_STD_RUST', 24, 165);
  ctx.fillText('SPRT_CORE', 410, 165);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bCanvas);
  bump.anisotropy = 4;
  bump.needsUpdate = true;

  return { map, bump };
}

function buildBackplaneMaps(): {
  map: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture;
} {
  const [c, ctx] = createCanvas(512, 320);
  const [eC, eCtx] = createCanvas(512, 320);

  ctx.fillStyle = '#181016';
  ctx.fillRect(0, 0, 512, 320);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, 512, 320);

  // Subtle smoked glass pixel grid
  ctx.strokeStyle = 'rgba(248, 113, 113, 0.25)';
  ctx.lineWidth = 2;
  for (let x = 32; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 32; y < 320; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Glowing pixel Redstone bus traces
  const glowPaths: [number, number][][] = [
    [[24, 48], [160, 48], [192, 80], [320, 80], [352, 48], [488, 48]],
    [[24, 160], [488, 160]],
    [[24, 272], [160, 272], [192, 240], [320, 240], [352, 272], [488, 272]],
  ];

  for (const pts of glowPaths) {
    for (const target of [ctx, eCtx]) {
      target.strokeStyle = '#DC2626';
      target.lineWidth = 5;
      target.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? target.moveTo(x, y) : target.lineTo(x, y)));
      target.stroke();
    }
  }

  // Repeater pips across middle bus
  for (let i = 0; i < 12; i++) {
    const px = 48 + i * 36;
    ctx.fillStyle = i % 2 === 0 ? '#EF4444' : '#7F1212';
    ctx.fillRect(px, 134, 22, 16);
    ctx.fillRect(px, 170, 22, 16);
    if (i % 2 === 0) {
      eCtx.fillStyle = '#EF4444';
      eCtx.fillRect(px, 134, 22, 16);
      eCtx.fillRect(px, 170, 22, 16);
    }
  }

  ctx.fillStyle = '#F5F0E6';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText('PACKETEVENTS REDSTONE TELEMETRY BUS', 32, 30);
  ctx.fillStyle = '#FCA5A5';
  ctx.fillText('64-TICK ZERO-GC RING BUFFER', 32, 304);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const emissive = new THREE.CanvasTexture(eC);
  emissive.colorSpace = THREE.SRGBColorSpace;
  emissive.needsUpdate = true;

  return { map, emissive };
}

function buildRearPlaqueTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 160);
  // Brushed aluminum-steel serial plaque
  const grad = ctx.createLinearGradient(0, 0, 512, 160);
  grad.addColorStop(0, '#444957');
  grad.addColorStop(0.5, '#646C7E');
  grad.addColorStop(1, '#373B47');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 484, 132);

  // Corner mounting screw etchings
  [
    [28, 28],
    [484, 28],
    [28, 132],
    [484, 132],
  ].forEach(([cx, cy]) => {
    ctx.fillStyle = '#1F242D';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy);
    ctx.lineTo(cx + 5, cy);
    ctx.stroke();
  });

  ctx.fillStyle = '#F5F0E6';
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VNIAC v2.2.0 — NATIVE CORE', 256, 68);

  ctx.fillStyle = '#E5E7EB';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText('RUST #![no_std] • JNI • REGISTERNATIVES • 80.2 KB', 256, 100);

  ctx.fillStyle = '#DC2626';
  ctx.fillRect(146, 116, 220, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** 32x32 Minecraft Cut Emerald / Oxidized Teal PBR set for Telemetry Thermal Printer */
function buildEmeraldPbr(): PbrMapSet {
  const size = 32;
  const [mC, m] = createCanvas(size, size);
  const [bC, b] = createCanvas(size, size);
  const [rC, r] = createCanvas(size, size);
  const rand = mulberry32(2887);
  const tones = ['#064E3B', '#047857', '#059669', '#10B981', '#065F46'];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const border = Math.min(x, y, size - 1 - x, size - 1 - y);
      const isGroove = border === 0;
      const isBevel = border === 1 || border === 2;
      const isFacet = (x + y) % 13 === 0 || (x === 8 && y > 6 && y < 25);

      let color = tones[Math.floor(rand() * tones.length)];
      let bump = 128 + Math.floor(rand() * 38);
      let rough = 104 + Math.floor(rand() * 44);

      if (isGroove) {
        color = '#022C22';
        bump = 28;
        rough = 205;
      } else if (isBevel) {
        color = x < 4 || y < 4 ? '#34D399' : '#047857';
        bump = 208;
        rough = 76;
      } else if (isFacet) {
        color = '#6EE7B7';
        bump = 186;
        rough = 68;
      }

      m.fillStyle = color;
      m.fillRect(x, y, 1, 1);
      b.fillStyle = `rgb(${bump},${bump},${bump})`;
      b.fillRect(x, y, 1, 1);
      r.fillStyle = `rgb(${rough},${rough},${rough})`;
      r.fillRect(x, y, 1, 1);
    }
  }

  return {
    map: finalizePixelTex(mC, 2, 2, true),
    bumpMap: finalizePixelTex(bC, 2, 2, false),
    roughnessMap: finalizePixelTex(rC, 2, 2, false),
  };
}

/** 32x32 Warm Cut Sandstone / Retro Cream PBR set for Dev API Microcomputer */
function buildSandstonePbr(): PbrMapSet {
  const size = 32;
  const [mC, m] = createCanvas(size, size);
  const [bC, b] = createCanvas(size, size);
  const [rC, r] = createCanvas(size, size);
  const rand = mulberry32(8423);
  const tones = ['#E6D7BC', '#EFE3CC', '#D8C5A3', '#F5ECDA', '#CBB590'];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const seam = y === 0 || (y === 16 && x % 4 !== 0) || x === 0;
      const band = y > 2 && y < 6 ? 1 : 0;
      let color = tones[(Math.floor(rand() * 4) + band) % tones.length];
      let bump = 132 + Math.floor(rand() * 34);
      let rough = 138 + Math.floor(rand() * 38);

      if (seam) {
        color = '#AD9570';
        bump = 46;
        rough = 212;
      } else if (y === 1 || x === 1) {
        color = '#FAF3E6';
        bump = 196;
        rough = 108;
      }

      m.fillStyle = color;
      m.fillRect(x, y, 1, 1);
      b.fillStyle = `rgb(${bump},${bump},${bump})`;
      b.fillRect(x, y, 1, 1);
      r.fillStyle = `rgb(${rough},${rough},${rough})`;
      r.fillRect(x, y, 1, 1);
    }
  }

  return {
    map: finalizePixelTex(mC, 3, 2, true),
    bumpMap: finalizePixelTex(bC, 3, 2, false),
    roughnessMap: finalizePixelTex(rC, 3, 2, false),
  };
}

/** High-DPI serrated white thermal receipt printout texture for TelemetryPrinter3D */
export function createReceiptTexture(): THREE.CanvasTexture {
  const w = 320;
  const h = 480;
  const [canvas, ctx] = createCanvas(w, h);
  ctx.clearRect(0, 0, w, h);

  // Draw serrated white thermal paper polygon
  ctx.fillStyle = '#F7F3EA';
  ctx.beginPath();
  ctx.moveTo(0, 14);
  const tooth = 16;
  for (let x = 0; x < w; x += tooth) {
    ctx.lineTo(x + tooth / 2, 0);
    ctx.lineTo(x + tooth, 14);
  }
  ctx.lineTo(w, h - 14);
  for (let x = w; x > 0; x -= tooth) {
    ctx.lineTo(x - tooth / 2, h);
    ctx.lineTo(x - tooth, h - 14);
  }
  ctx.closePath();
  ctx.fill();

  // Subtle paper border ink
  ctx.strokeStyle = 'rgba(10,10,12,0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Pixel Shield-V stamp top center
  ctx.fillStyle = '#0A0A0C';
  ctx.fillRect(136, 28, 48, 40);
  ctx.fillStyle = '#F7F3EA';
  ctx.fillRect(142, 34, 36, 28);
  ctx.fillStyle = '#0A0A0C';
  ctx.fillRect(148, 40, 6, 12);
  ctx.fillRect(166, 40, 6, 12);
  ctx.fillRect(154, 52, 12, 6);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(155, 38, 10, 8);

  ctx.fillStyle = '#0A0A0C';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VNIAC v2.2.0', w / 2, 96);
  ctx.font = 'bold 12px "JetBrains Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.fillText('/vniac record REPORT', w / 2, 116);

  // Dashed divider
  const dash = (y: number) => {
    ctx.strokeStyle = '#94A3B8';
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(22, y);
    ctx.lineTo(w - 22, y);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  dash(134);
  ctx.textAlign = 'left';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';

  const rows: [string, string, string][] = [
    ['TARGET', 'xPvP_Pro', '#0A0A0C'],
    ['SERVER', 'Paper 1.21.11+', '#0A0A0C'],
    ['PING', '32ms (COMP)', '#065F46'],
    ['TICK CTX', '64T RING', '#0A0A0C'],
    ['AimA VL', '6  [SNAP]', '#DC2626'],
    ['GCD LOCK', '0.0082 deg', '#0A0A0C'],
    ['SPRT CONF', '99.4%', '#DC2626'],
    ['VelocityA', 'AUTO-OFF', '#92400E'],
    ['Zero-GC', 'OK (0 ALLOC)', '#065F46'],
  ];

  rows.forEach(([k, v, c], i) => {
    const ry = 162 + i * 24;
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'left';
    ctx.fillText(k, 24, ry);
    ctx.fillStyle = c;
    ctx.textAlign = 'right';
    ctx.fillText(v, w - 24, ry);
  });

  dash(382);
  ctx.fillStyle = '#065F46';
  ctx.textAlign = 'center';
  ctx.font = 'bold 16px "JetBrains Mono", monospace';
  ctx.fillText('[ CSV SAVED ]', w / 2, 408);

  // Retro barcode stripes
  for (let x = 36; x < w - 36; x += 6) {
    const bw = (x * 7) % 5 === 0 ? 4 : 2;
    ctx.fillStyle = '#0A0A0C';
    ctx.fillRect(x, 422, bw, 32);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function getSharedTexturePack(): SharedTexturePack {
  if (cachedPack) return cachedPack;

  const obsidian = buildObsidianPbr();
  const blackstone = buildBlackstonePbr();
  const netherite = buildNetheritePbr();
  const copper = buildCopperPbr();
  const emerald = buildEmeraldPbr();
  const sandstone = buildSandstonePbr();
  const knurlBump = buildKnurlTexture();
  const pcb = buildPcbMaps();
  const backplane = buildBackplaneMaps();
  const rearPlaqueMap = buildRearPlaqueTexture();

  cachedPack = {
    obsidian,
    blackstone,
    netherite,
    copper,
    emerald,
    sandstone,
    knurlBump,
    pcbMap: pcb.map,
    pcbBump: pcb.bump,
    backplaneMap: backplane.map,
    backplaneEmissive: backplane.emissive,
    rearPlaqueMap,
    dispose: () => {
      [obsidian, blackstone, netherite, copper, emerald, sandstone].forEach((set) => {
        set.map.dispose();
        set.bumpMap.dispose();
        set.roughnessMap.dispose();
      });
      knurlBump.dispose();
      pcb.map.dispose();
      pcb.bump.dispose();
      backplane.map.dispose();
      backplane.emissive.dispose();
      rearPlaqueMap.dispose();
      cachedPack = null;
    },
  };
  return cachedPack;
}

export function createFaceplateLabelTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(width, height);
  ctx.clearRect(0, 0, width, height);
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createDotMatrixDisplayTexture(
  text: string,
  fgColor = '#F5F0E6',
  bgColor = '#07080D',
  accentBar = false
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(192, 64);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 192, 64);

  // Subtle unlit LED matrix dots
  ctx.fillStyle = 'rgba(245, 240, 230, 0.08)';
  for (let y = 7; y < 59; y += 6) {
    for (let x = 7; x < 186; x += 6) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const [, mCtx] = createCanvas(192, 64);
  mCtx.fillStyle = '#000';
  mCtx.fillRect(0, 0, 192, 64);
  mCtx.fillStyle = '#fff';
  mCtx.font = 'bold 34px "JetBrains Mono", monospace';
  mCtx.textAlign = 'center';
  mCtx.textBaseline = 'middle';
  mCtx.fillText(text, 96, 31);
  const img = mCtx.getImageData(0, 0, 192, 64).data;

  for (let y = 7; y < 59; y += 6) {
    for (let x = 7; x < 186; x += 6) {
      const idx = (y * 192 + x) * 4;
      if (img[idx] > 105) {
        ctx.fillStyle = fgColor;
        ctx.shadowColor = fgColor;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.shadowBlur = 0;

  if (accentBar) {
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(10, 56, 172, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createMetalChipTexture(
  title: string,
  subtitle: string
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#505666');
  grad.addColorStop(0.5, '#788094');
  grad.addColorStop(1, '#3D4250');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#E0B45A';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 228, 228);

  // Pin-1 glowing crimson marker
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.arc(40, 40, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0A0B0F';
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 120);

  ctx.fillStyle = '#1E293B';
  ctx.font = 'bold 22px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 128, 158);

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText('VNIAC • L7 OBF', 128, 206);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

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

export interface MicroMaterialPack {
  obsidianBump: THREE.CanvasTexture;
  obsidianRoughness: THREE.CanvasTexture;
  titaniumBump: THREE.CanvasTexture;
  copperBump: THREE.CanvasTexture;
  gimbalTickMap: THREE.CanvasTexture;
  dioramaGridMap: THREE.CanvasTexture;
  pcbMap: THREE.CanvasTexture;
  pcbBump: THREE.CanvasTexture;
  dieLabelMap: THREE.CanvasTexture;
  opticalBusMap: THREE.CanvasTexture;
  backplateMap: THREE.CanvasTexture;
  shroudEmblemMap: THREE.CanvasTexture;
  dispose: () => void;
}

let packCache: MicroMaterialPack | null = null;

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function finalizeRepeat(
  canvas: HTMLCanvasElement,
  rx = 2,
  ry = 2,
  srgb = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Ultra-fine sandblasted anodized obsidian micro-grain (ZERO noisy brick/stone patterns) */
function buildObsidianMicroMaps() {
  const size = 256;
  const [bC, b] = createCanvas(size, size);
  const [rC, r] = createCanvas(size, size);
  const bImg = b.createImageData(size, size);
  const rImg = r.createImageData(size, size);
  const rand = mulberry32(2026);

  for (let i = 0; i < size * size; i++) {
    const off = i * 4;
    const fine = (rand() - 0.5) * 24;
    const bv = Math.max(100, Math.min(160, 128 + fine));
    const rv = Math.max(82, Math.min(138, 108 + fine * 0.7));
    bImg.data[off] = bImg.data[off + 1] = bImg.data[off + 2] = bv;
    bImg.data[off + 3] = 255;
    rImg.data[off] = rImg.data[off + 1] = rImg.data[off + 2] = rv;
    rImg.data[off + 3] = 255;
  }
  b.putImageData(bImg, 0, 0);
  r.putImageData(rImg, 0, 0);
  return {
    bump: finalizeRepeat(bC, 2, 2, false),
    rough: finalizeRepeat(rC, 2, 2, false),
  };
}

/** Fine directional brushed titanium/copper finish */
function buildDirectionalBrush(seed: number, variance: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  const rand = mulberry32(seed);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = Math.floor(128 + (rand() - 0.5) * variance);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  return finalizeRepeat(c, 1, 1, false);
}

/** Engraved coordinate grid for the Chapter 2 Combat Diorama pedestal top */
function buildDioramaGridMap(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(1024, 1024);
  ctx.fillStyle = '#111116';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle architectural tile lines
  ctx.strokeStyle = 'rgba(244, 242, 237, 0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 1024; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Outer perimeter precision border
  ctx.strokeStyle = 'rgba(244, 242, 237, 0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 976, 976);

  // Crosshair axes
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(512, 48);
  ctx.lineTo(512, 976);
  ctx.moveTo(48, 512);
  ctx.lineTo(976, 512);
  ctx.stroke();

  // Concentric range circles (1b, 2b, 3b combat reach scale!)
  [140, 265, 390].forEach((r, idx) => {
    ctx.strokeStyle = idx === 2 ? 'rgba(220,38,38,0.42)' : 'rgba(244,242,237,0.14)';
    ctx.setLineDash(idx === 2 ? [10, 8] : [6, 10]);
    ctx.beginPath();
    ctx.arc(512, 512, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(244,242,237,0.52)';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText('VNIAC // COMBAT ARENA GRID', 46, 62);
  ctx.fillText('3.00b MAX REACH', 780, 62);
  ctx.fillText('64-TICK ZERO-GC', 46, 982);
  ctx.fillText('1:1 VOXEL SCALE', 786, 982);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Titanium gimbal tick band engraving */
function buildGimbalTickMap(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(1024, 64);
  ctx.fillStyle = '#2A2D35';
  ctx.fillRect(0, 0, 1024, 64);
  for (let x = 0; x < 1024; x += 16) {
    const major = x % 64 === 0;
    ctx.fillStyle = major ? '#F4F2ED' : 'rgba(244,242,237,0.38)';
    ctx.fillRect(x, major ? 12 : 22, major ? 3 : 2, major ? 40 : 20);
  }
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(240, 0, 18, 64);
  ctx.fillRect(760, 0, 18, 64);
  return finalizeRepeat(c, 1, 1, true);
}

/** High-density gold-on-black PCB texture for 1U Server Accelerator Blade (Layer 3) */
function buildAcceleratorPcb() {
  const [c, ctx] = createCanvas(1024, 480);
  const [bC, bCtx] = createCanvas(1024, 480);

  ctx.fillStyle = '#0B0C10';
  ctx.fillRect(0, 0, 1024, 480);
  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, 1024, 480);

  // Fine perimeter copper bus
  ctx.strokeStyle = 'rgba(217, 174, 86, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 988, 444);

  const trace = (pts: [number, number][], color: string, w = 2.6) => {
    for (const [t, col] of [
      [ctx, color],
      [bCtx, '#D8D8D8'],
    ] as const) {
      t.strokeStyle = col;
      t.lineWidth = w;
      t.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? t.moveTo(px, py) : t.lineTo(px, py)));
      t.stroke();
    }
    const last = pts[pts.length - 1];
    ctx.fillStyle = '#E5BE6C';
    ctx.beginPath();
    ctx.arc(last[0], last[1], 4, 0, Math.PI * 2);
    ctx.fill();
  };

  // High-speed differential gold trace bundles radiating from center die
  for (let i = 0; i < 12; i++) {
    const oy = 110 + i * 24;
    trace(
      [
        [370, oy],
        [240 - (i % 4) * 18, oy],
        [180 - (i % 3) * 14, oy + (i < 6 ? -36 : 36)],
        [52, oy + (i < 6 ? -36 : 36)],
      ],
      i % 3 === 0 ? '#DC2626' : '#D9AE56',
      2.4
    );
    trace(
      [
        [654, oy],
        [784 + (i % 4) * 18, oy],
        [844 + (i % 3) * 14, oy + (i < 6 ? -36 : 36)],
        [972, oy + (i < 6 ? -36 : 36)],
      ],
      i % 3 === 0 ? '#DC2626' : '#D9AE56',
      2.4
    );
  }

  for (let i = 0; i < 9; i++) {
    const ox = 400 + i * 28;
    trace(
      [
        [ox, 128],
        [ox, 70 - (i % 2) * 16],
        [ox + (i - 4) * 20, 36],
      ],
      '#D9AE56',
      2.2
    );
    trace(
      [
        [ox, 352],
        [ox, 408 + (i % 2) * 14],
        [ox + (i - 4) * 18, 444],
      ],
      '#D9AE56',
      2.2
    );
  }

  // Silkscreen markings
  ctx.fillStyle = 'rgba(244,242,237,0.82)';
  ctx.font = 'bold 16px "JetBrains Mono", monospace';
  ctx.fillText('VNIAC // 1U ACCELERATOR PCB REV 2.2', 40, 46);
  ctx.fillText('PACKET_BUS -> JNI_REG -> SPRT', 40, 448);
  ctx.fillStyle = '#EF4444';
  ctx.fillText('LAYER 7 OBF • 80.2 KB', 780, 46);
  ctx.fillStyle = 'rgba(244,242,237,0.62)';
  ctx.fillText('LINUX x64 • ARM64 • WIN x64', 730, 448);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bC);
  bump.anisotropy = 4;
  bump.needsUpdate = true;

  return { map, bump };
}

/** Mirror-chrome processor silicon die silkscreen */
function buildDieLabelMap(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  const g = ctx.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, '#CBD5E1');
  g.addColorStop(0.45, '#F8FAFC');
  g.addColorStop(1, '#94A3B8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#09090B';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 464, 464);

  // Corner pin-1 crimson indicator
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.arc(64, 64, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#09090B';
  ctx.font = 'bold 46px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RUST #![no_std]', 256, 224);

  ctx.fillStyle = '#DC2626';
  ctx.font = 'bold 40px "JetBrains Mono", monospace';
  ctx.fillText('JNI • 80.2 KB', 256, 294);

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 22px "JetBrains Mono", monospace';
  ctx.fillText('REGISTERNATIVES • 0 GC', 256, 366);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Smoked-glass PacketEvents optical data layer texture */
function buildOpticalBusMap(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(1024, 480);
  ctx.fillStyle = 'rgba(10, 12, 18, 0.72)';
  ctx.fillRect(0, 0, 1024, 480);

  ctx.strokeStyle = 'rgba(244,242,237,0.16)';
  ctx.lineWidth = 2;
  for (let x = 64; x < 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 480);
    ctx.stroke();
  }
  for (let y = 64; y < 480; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // glowing horizontal PacketEvents lanes
  [120, 240, 360].forEach((ly, i) => {
    ctx.strokeStyle = i === 1 ? '#EF4444' : 'rgba(244,242,237,0.45)';
    ctx.lineWidth = i === 1 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(40, ly);
    ctx.lineTo(984, ly);
    ctx.stroke();
  });

  ctx.fillStyle = '#F4F2ED';
  ctx.font = 'bold 22px "JetBrains Mono", monospace';
  ctx.fillText('PACKETEVENTS OPTICAL SYNC LAYER', 48, 56);
  ctx.fillStyle = '#EF4444';
  ctx.fillText('3-OS AUTO-LOADER: LINUX x64  |  LINUX ARM64  |  WINDOWS x64', 48, 444);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Brushed Netherite laser-etched backplate serial map */
function buildBackplateMap(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(1024, 480);
  const g = ctx.createLinearGradient(0, 0, 1024, 480);
  g.addColorStop(0, '#23262E');
  g.addColorStop(0.5, '#343844');
  g.addColorStop(1, '#1E2028');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 480);

  ctx.strokeStyle = 'rgba(244,242,237,0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 976, 432);

  ctx.fillStyle = '#F4F2ED';
  ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VNIAC v2.2.0 • LAYER 7 OBF', 512, 224);

  ctx.fillStyle = '#94A3B8';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText('NATIVE RUST/JNI CORE • REGISTERNATIVES • ALL RIGHTS RESERVED', 512, 272);

  ctx.fillStyle = '#DC2626';
  ctx.fillRect(362, 304, 300, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Minimal machined Obsidian Top Shroud Shield-V emblem overlay */
function buildShroudEmblemMap(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(1024, 480);
  ctx.clearRect(0, 0, 1024, 480);

  ctx.strokeStyle = 'rgba(244,242,237,0.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 976, 432);

  // Shield-V left mark
  ctx.strokeStyle = '#F4F2ED';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(76, 178);
  ctx.lineTo(132, 162);
  ctx.lineTo(188, 178);
  ctx.lineTo(188, 248);
  ctx.quadraticCurveTo(188, 290, 132, 316);
  ctx.quadraticCurveTo(76, 290, 76, 248);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(104, 206);
  ctx.lineTo(132, 272);
  ctx.lineTo(160, 206);
  ctx.stroke();
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(123, 192, 18, 18);

  // Minimal serial text right
  ctx.fillStyle = '#F4F2ED';
  ctx.font = 'bold 28px "JetBrains Mono", monospace';
  ctx.fillText('VNIAC // 1U ACCELERATOR', 224, 232);
  ctx.fillStyle = '#94A3B8';
  ctx.font = 'bold 18px "JetBrains Mono", monospace';
  ctx.fillText('NATIVE RUST/JNI • 80.2 KB • 0 GC HOT PATH', 224, 268);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(224, 288, 120, 4);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function getMicroMaterialPack(): MicroMaterialPack {
  if (packCache) return packCache;
  const obs = buildObsidianMicroMaps();
  const titaniumBump = buildDirectionalBrush(311, 46);
  const copperBump = buildDirectionalBrush(613, 52);
  const gimbalTickMap = buildGimbalTickMap();
  const dioramaGridMap = buildDioramaGridMap();
  const pcb = buildAcceleratorPcb();
  const dieLabelMap = buildDieLabelMap();
  const opticalBusMap = buildOpticalBusMap();
  const backplateMap = buildBackplateMap();
  const shroudEmblemMap = buildShroudEmblemMap();

  packCache = {
    obsidianBump: obs.bump,
    obsidianRoughness: obs.rough,
    titaniumBump,
    copperBump,
    gimbalTickMap,
    dioramaGridMap,
    pcbMap: pcb.map,
    pcbBump: pcb.bump,
    dieLabelMap,
    opticalBusMap,
    backplateMap,
    shroudEmblemMap,
    dispose: () => {
      obs.bump.dispose();
      obs.rough.dispose();
      titaniumBump.dispose();
      copperBump.dispose();
      gimbalTickMap.dispose();
      dioramaGridMap.dispose();
      pcb.map.dispose();
      pcb.bump.dispose();
      dieLabelMap.dispose();
      opticalBusMap.dispose();
      backplateMap.dispose();
      shroudEmblemMap.dispose();
      packCache = null;
    },
  };
  return packCache;
}

import { useSyncExternalStore } from 'react';

/**
 * Zero-asset Web Audio API synthesizer for VNIAC tactile hardware sounds.
 * Defaults to OFF to respect browser autoplay policies until explicitly toggled on.
 */
let soundEnabled = false;
let audioCtx: AudioContext | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((cb) => cb());
}

function ensureContext(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(next: boolean): void {
  soundEnabled = next;
  notify();
  if (next) {
    ensureContext();
    playKeyThock();
  }
}

export function toggleSound(): boolean {
  setSoundEnabled(!soundEnabled);
  return soundEnabled;
}

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => soundEnabled,
    () => false
  );
}

/** Crisp mechanical keycap thock + subtle bottom-out click */
export function playKeyThock(): void {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Low-mid resonant thock body
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(195, now);
  osc.frequency.exponentialRampToValueAtTime(68, now + 0.065);
  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.08);

  // Short filtered click transient
  const bufSize = Math.floor(ctx.sampleRate * 0.018);
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1850, now);
  bp.Q.setValueAtTime(1.8, now);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.12, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
  noise.connect(bp);
  bp.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);
}

/** Metallic industrial toggle switch snap */
export function playToggleSnap(): void {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  [0, 0.014].forEach((offset, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(idx === 0 ? 1280 : 2100, now + offset);
    osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 420 : 680, now + offset + 0.028);
    gain.gain.setValueAtTime(idx === 0 ? 0.065 : 0.045, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.032);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.035);
  });
}

/** Subtle retro thermal receipt printer buzz/zip */
export function playPrinterZip(): void {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const dur = 0.56;

  // Stepper motor pulse train
  const steps = 14;
  for (let i = 0; i < steps; i++) {
    const t = now + i * (dur / steps);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140 + (i % 3) * 45 + i * 8, t);
    gain.gain.setValueAtTime(0.022, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.028);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(980, t);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.03);
  }
}

/** Retro 8-bit Sentinel lock-on blip */
export function playScanBlip(): void {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes = [880, 1174.66, 1567.98];
  notes.forEach((freq, i) => {
    const t = now + i * 0.045;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.055, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  });
}

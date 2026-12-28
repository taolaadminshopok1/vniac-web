import { useSyncExternalStore } from 'react';

/**
 * Zero-asset aerospace mechanical Web Audio API synthesizer.
 * Defaults OFF to respect browser autoplay policies until explicitly toggled on.
 */
let soundEnabled = false;
let audioCtx: AudioContext | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((cb) => cb());
}

function getCtx(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

export function setSoundEnabled(next: boolean): void {
  soundEnabled = next;
  notify();
  if (next) {
    getCtx();
    playUiTick();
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

/** Subtle milled-switch tick for tabs, menu, and buttons */
export function playUiTick(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.032);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.04);
}

/** Aerospace mechanical armor unlock + resonant crystal lock-on chime */
export function playAegisLock(expanding: boolean): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Low servo pneumatic pulse
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = 'triangle';
  sub.frequency.setValueAtTime(expanding ? 92 : 165, now);
  sub.frequency.exponentialRampToValueAtTime(expanding ? 210 : 72, now + 0.22);
  subGain.gain.setValueAtTime(0.14, now);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
  sub.connect(subGain);
  subGain.connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 0.26);

  // Clean harmonic lock confirmation tones
  const freqs = expanding ? [440, 660, 990] : [520, 330];
  freqs.forEach((f, i) => {
    const t = now + 0.05 + i * 0.055;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.055, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  });
}

/** Clean precision detent click for diorama switching */
export function playTabSelect(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.018].forEach((off, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(idx === 0 ? 780 : 1120, now + off);
    osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 280 : 420, now + off + 0.028);
    g.gain.setValueAtTime(idx === 0 ? 0.075 : 0.045, now + off);
    g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.032);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + off);
    osc.stop(now + off + 0.036);
  });
}

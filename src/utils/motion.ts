import type { Transition } from 'framer-motion';

/**
 * Centralized deliberate easing curves (AGENTS.md standard).
 * ZERO linear / default CSS ease for UI motion.
 */
export const EXPO_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const QUINT_IN_OUT: [number, number, number, number] = [0.83, 0, 0.17, 1];

export const TACTILE_SPRING: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const MASKED_REVEAL_TRANSITION: Transition = {
  duration: 0.72,
  ease: EXPO_OUT,
};

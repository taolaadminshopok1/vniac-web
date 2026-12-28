import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QUINT_IN_OUT } from '../utils/motion';

export interface ShutterState {
  active: boolean;
  label: string;
  accent: string;
  key: number;
}

const COLUMNS = 6;

/**
 * Architectural split-shutter / ink curtain TransitionOverlay engine
 * using Quint In-Out [0.83, 0, 0.17, 1] when navigating between chapters.
 */
export const TransitionOverlay: React.FC<{ state: ShutterState }> = ({
  state,
}) => {
  return (
    <AnimatePresence>
      {state.active && (
        <div
          key={state.key}
          aria-hidden="true"
          className="fixed inset-0 z-[220] pointer-events-none flex"
        >
          {Array.from({ length: COLUMNS }).map((_, idx) => (
            <motion.div
              key={idx}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: [0, 1, 1, 0] }}
              transition={{
                duration: 0.62,
                delay: idx * 0.032,
                times: [0, 0.36, 0.62, 1],
                ease: QUINT_IN_OUT,
              }}
              style={{
                transformOrigin: idx % 2 === 0 ? 'top center' : 'bottom center',
                backgroundColor: idx === 0 || idx === COLUMNS - 1 ? '#09090B' : '#111114',
                borderRight: '1px solid rgba(255,255,255,0.08)',
              }}
              className="flex-1 h-full relative"
            >
              {idx === 2 && (
                <div
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{ backgroundColor: state.accent }}
                />
              )}
            </motion.div>
          ))}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: [0, 1, 1, 0], y: [12, 0, 0, -10] }}
            transition={{ duration: 0.62, times: [0, 0.25, 0.7, 1], ease: QUINT_IN_OUT }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="font-mono text-xs sm:text-sm uppercase tracking-[0.28em] text-[#FAFAFA] px-5 py-2.5 rounded-full border border-white/15 bg-[#09090B]/90">
              {state.label}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

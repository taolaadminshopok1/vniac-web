import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export interface WipeState {
  active: boolean;
  color: string;
  secondaryColor: string;
  key: number;
}

interface PixelWipeTransitionProps {
  wipe: WipeState;
}

const COLS = 10;
const ROWS = 6;

/**
 * Stepped 8-bit Minecraft staircase pixel-block wipe cascading diagonally
 * across the viewport (~450ms total) whenever navigating via Menu or major jumps.
 */
export const PixelWipeTransition: React.FC<PixelWipeTransitionProps> = ({
  wipe,
}) => {
  return (
    <AnimatePresence>
      {wipe.active && (
        <div
          key={wipe.key}
          className="fixed inset-0 z-[220] pointer-events-none grid"
          style={{
            gridTemplateColumns: `repeat(${COLS}, 1fr)`,
            gridTemplateRows: `repeat(${ROWS}, 1fr)`,
          }}
          aria-hidden="true"
        >
          {Array.from({ length: ROWS * COLS }).map((_, idx) => {
            const r = Math.floor(idx / COLS);
            const c = idx % COLS;
            const diag = (r + c) / (ROWS + COLS - 2);
            const isAlt = (r + c) % 3 === 0;
            return (
              <motion.div
                key={idx}
                initial={{ scaleY: 0, opacity: 1 }}
                animate={{ scaleY: [0, 1.04, 1.04, 0] }}
                transition={{
                  duration: 0.46,
                  delay: diag * 0.14,
                  times: [0, 0.34, 0.66, 1],
                  ease: 'easeInOut',
                }}
                style={{
                  transformOrigin: c % 2 === 0 ? 'top center' : 'bottom center',
                  backgroundColor: isAlt ? wipe.secondaryColor : wipe.color,
                  boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)',
                }}
              />
            );
          })}
        </div>
      )}
    </AnimatePresence>
  );
};

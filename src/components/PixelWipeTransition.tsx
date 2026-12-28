import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QUINT_IN_OUT } from '../utils/motion';

export interface WipeState {
  active: boolean;
  label: string;
  accent: string;
  key: number;
}

interface PixelWipeTransitionProps {
  state: WipeState;
}

const COLUMNS = 8;

/**
 * 8-bit Minecraft Staircase Curtain Wipe (`PixelWipeTransition`).
 * Cascading stepped obsidian columns wipe diagonally across the viewport
 * whenever navigating sections from the Menu Drawer or Hero CTAs.
 */
export const PixelWipeTransition: React.FC<PixelWipeTransitionProps> = ({
  state,
}) => {
  return (
    <AnimatePresence>
      {state.active && (
        <div
          key={state.key}
          className="fixed inset-0 z-[220] pointer-events-none flex"
          aria-hidden="true"
        >
          {Array.from({ length: COLUMNS }).map((_, i) => (
            <div key={i} className="relative flex-1 h-full overflow-hidden">
              <motion.div
                initial={{ y: '104%' }}
                animate={{ y: '0%' }}
                exit={{ y: '-104%' }}
                transition={{
                  duration: 0.3,
                  delay: i * 0.028,
                  ease: QUINT_IN_OUT,
                }}
                className="w-full h-full bg-[#09090B] border-r border-white/[0.06] flex flex-col justify-between"
              >
                {/* Crisp stepped Minecraft accent cap on leading/trailing edges */}
                <span
                  className="block w-full h-[3px]"
                  style={{ backgroundColor: state.accent }}
                />
                <span
                  className="block w-full h-[2px] opacity-40"
                  style={{ backgroundColor: state.accent }}
                />
              </motion.div>
            </div>
          ))}

          {/* Centered chapter badge at peak staircase cover */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.2, delay: 0.14 }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6"
          >
            <div className="flex items-center gap-1">
              {[0, 1, 2, 3].map((p) => (
                <span
                  key={p}
                  className="w-2.5 h-2.5"
                  style={{
                    backgroundColor: p === 1 ? state.accent : 'rgba(250,250,250,0.22)',
                  }}
                />
              ))}
            </div>
            <div className="font-mono text-xs sm:text-sm uppercase tracking-[0.26em] text-[#FAFAFA] font-semibold text-center">
              {state.label}
            </div>
            <div
              className="h-[2px] w-16"
              style={{ backgroundColor: state.accent }}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

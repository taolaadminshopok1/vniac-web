import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EXPO_OUT, QUINT_IN_OUT } from '../utils/motion';

/**
 * Snappy ~0.6s Curtain Preloader displaying the custom VNIAC Shield-V SVG
 * drawing itself via pathLength before lifting cleanly into the Hero.
 */
export const CurtainPreloader: React.FC = () => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(() => setVisible(false), 620);
    return () => window.clearTimeout(t);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="vniac-preloader"
          initial={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.48, ease: QUINT_IN_OUT }}
          className="fixed inset-0 z-[260] bg-[#09090B] text-[#FAFAFA] flex flex-col items-center justify-center pointer-events-none select-none"
          aria-hidden="true"
        >
          <div className="relative flex flex-col items-center gap-4">
            <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none">
              <motion.path
                d="M10 14L32 6L54 14V31C54 45 43.5 54 32 58C20.5 54 10 45 10 31V14Z"
                stroke="#FAFAFA"
                strokeWidth="2.5"
                strokeLinecap="square"
                strokeLinejoin="miter"
                strokeDasharray="156"
                initial={{ strokeDashoffset: 156, opacity: 0.35 }}
                animate={{ strokeDashoffset: 0, opacity: 1 }}
                transition={{ duration: 0.44, ease: EXPO_OUT }}
              />
              <motion.path
                d="M21 23L32 45L43 23"
                stroke="#DC2626"
                strokeWidth="3.8"
                strokeLinecap="square"
                strokeLinejoin="miter"
                strokeDasharray="54"
                initial={{ strokeDashoffset: 54 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 0.34, delay: 0.14, ease: EXPO_OUT }}
              />
              <motion.rect
                x="29"
                y="18"
                width="6"
                height="6"
                fill="#FAFAFA"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.28, ease: EXPO_OUT }}
              />
            </svg>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-[#A1A1AA]">
              <span>VNIAC</span>
              <span className="text-[#DC2626]">v2.2.0</span>
              <span>NATIVE</span>
            </div>
            <motion.div
              className="h-[2px] w-28 bg-white/10 overflow-hidden"
            >
              <motion.div
                className="h-full bg-[#DC2626]"
                initial={{ scaleX: 0, transformOrigin: '0% 50%' }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.56, ease: EXPO_OUT }}
              />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

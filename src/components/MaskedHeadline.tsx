import React from 'react';
import { motion } from 'framer-motion';
import { EXPO_OUT } from '../utils/motion';

interface MaskedHeadlineProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Reliable masked slide-up headline reveal.
 * Attaches `whileInView` to the outer non-translated `<motion.h2>` so
 * IntersectionObserver ALWAYS triggers — never getting stuck clipped inside overflow-hidden.
 */
export const MaskedHeadline: React.FC<MaskedHeadlineProps> = ({
  children,
  className = '',
}) => (
  <motion.h2
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 'some' }}
    className={`overflow-hidden pb-[0.16em] tracking-[-0.03em] leading-[1.06] ${className}`}
  >
    <motion.span
      className="block"
      variants={{
        hidden: { y: '108%', opacity: 0.001 },
        visible: {
          y: '0%',
          opacity: 1,
          transition: { duration: 0.62, ease: EXPO_OUT },
        },
      }}
    >
      {children}
    </motion.span>
  </motion.h2>
);

import type { ReactNode } from 'react';
import { motion, type Variants } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useMediaQuery';

/** Shared spring-ish easing, matching `ease-spring` in the Tailwind theme. */
export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Parent variant that staggers its children by 50ms. */
export const riseContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
};

/** Child variant: fade in with a 12px rise. */
export const riseItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

export interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds of delay - pass `index * 0.05` for a staggered grid. */
  delay?: number;
  /** Rise distance in pixels. */
  y?: number;
}

/**
 * Fade + rise on first scroll into view. Renders a plain wrapper (no motion
 * values, no transform) when the user has asked to reduce motion.
 */
export function Reveal({ children, className, delay = 0, y = 12 }: RevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

export default Reveal;

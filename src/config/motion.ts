import type { Variants } from 'framer-motion';
import { ANIMATION_CONFIG } from './constants';

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: ANIMATION_CONFIG.item }
};

export const metricVariants: Variants = {
  hidden: itemVariants.hidden,
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: ANIMATION_CONFIG.item.duration, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

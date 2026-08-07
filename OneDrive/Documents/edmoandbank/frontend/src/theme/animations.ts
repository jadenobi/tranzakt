import { Variants } from 'framer-motion';

export const premiumAnimations: Record<string, Variants> = {
  fadeInUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
  },
  glassHover: {
    initial: { scale: 1, backgroundColor: 'rgba(15, 23, 42, 0.7)' },
    hover: { 
      scale: 1.02, 
      backgroundColor: 'rgba(30, 41, 59, 0.8)',
      boxShadow: '0 0 20px rgba(16, 185, 129, 0.2)',
      transition: { duration: 0.3 }
    }
  },
  staggerContainer: {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  },
  buttonTap: {
    initial: { scale: 1 },
    tap: { scale: 0.95 }
  },
  glowPulse: {
    animate: {
      boxShadow: [
        '0 0 0px rgba(16, 185, 129, 0)',
        '0 0 15px rgba(16, 185, 129, 0.4)',
        '0 0 0px rgba(16, 185, 129, 0)'
      ],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: 'easeInOut'
      }
    }
  }
};

export default premiumAnimations;

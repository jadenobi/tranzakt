import React, { useRef } from 'react';
import { motion, HTMLMotionProps, useMotionValue, useMotionTemplate } from 'framer-motion';

interface PremiumCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  delay?: number;
  hoverLift?: boolean;
  glowColor?: 'emerald' | 'blue' | 'violet' | 'amber' | 'none';
  noPadding?: boolean;
  children?: React.ReactNode;
}

const GLOW_COLORS = {
  emerald: 'hover:shadow-[0_4px_30px_rgba(0,229,160,0.1)]',
  blue:    'hover:shadow-[0_4px_30px_rgba(79,142,247,0.1)]',
  violet:  'hover:shadow-[0_4px_30px_rgba(139,92,246,0.1)]',
  amber:   'hover:shadow-[0_4px_30px_rgba(245,200,66,0.1)]',
  none:    '',
};

const GLOW_RGB = {
  emerald: '0, 229, 160',
  blue:    '79, 142, 247',
  violet:  '139, 92, 246',
  amber:   '245, 200, 66',
  none:    '255, 255, 255',
};

const PremiumCard = React.forwardRef<HTMLDivElement, PremiumCardProps>(
  (
    {
      className = '',
      delay = 0,
      hoverLift = true,
      glowColor = 'emerald',
      noPadding = false,
      children,
      ...props
    },
    ref
  ) => {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    };

    const targetRgb = GLOW_RGB[glowColor];

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ delay, duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
        whileHover={hoverLift ? { y: -3, transition: { duration: 0.2 } } : undefined}
        onMouseMove={handleMouseMove}
        className={[
          'relative rounded-3xl overflow-hidden group',
          'transition-all duration-300',
          !noPadding && 'p-6',
          'bg-[#0f1629] noise-overlay',
          'shadow-[0_4px_24px_rgba(0,0,0,0.4)]',
          GLOW_COLORS[glowColor],
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {/* Border Spotlight - Tracks Mouse */}
        <motion.div
          className="absolute inset-0 z-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-[inherit]"
          style={{
            background: useMotionTemplate`radial-gradient(400px circle at ${mouseX}px ${mouseY}px, rgba(${targetRgb}, 0.15), transparent 80%)`,
          }}
        />

        {/* Interior Fill Spotlight - Tracks Mouse */}
        <motion.div
          className="absolute inset-[1px] z-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[inherit] bg-[#0f1629]"
          style={{
            background: useMotionTemplate`radial-gradient(300px circle at ${mouseX}px ${mouseY}px, rgba(${targetRgb}, 0.03), #0f1629 100%)`,
          }}
        />

        {/* Base Border */}
        <div className="absolute inset-0 rounded-[inherit] border border-white/6 pointer-events-none z-0" />

        {/* Content */}
        <div className="relative z-10 h-full">{children}</div>
      </motion.div>
    );
  }
);

PremiumCard.displayName = 'PremiumCard';
export default PremiumCard;

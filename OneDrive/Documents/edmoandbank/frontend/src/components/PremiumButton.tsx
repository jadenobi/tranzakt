import React, { useRef, useState } from 'react';
import { motion, HTMLMotionProps, useMotionValue, useSpring, useMotionTemplate } from 'framer-motion';

// ─── Loading Spinner ─────────────────────────────────────────────────────────
const Spinner: React.FC = () => (
  <motion.div
    animate={{ rotate: 360 }}
    transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
    className="w-4 h-4 rounded-full border-2 border-current border-t-transparent"
  />
);

// ─── Types ────────────────────────────────────────────────────────────────────
interface PremiumButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'glass' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  glow?: boolean;
  fullWidth?: boolean;
  children?: React.ReactNode;
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const VARIANTS: Record<NonNullable<PremiumButtonProps['variant']>, string> = {
  primary:
    'bg-emerald-500 text-black font-black border-transparent shadow-[0_4px_20px_rgba(0,199,133,0.30)]',
  secondary:
    'bg-white/5 text-white border-white/10 backdrop-blur-sm',
  outline:
    'bg-transparent text-white border-white/20',
  glass:
    'bg-white/8 backdrop-blur-xl text-white border-white/10',
  danger:
    'bg-rose-500/10 text-rose-400 border-rose-500/25',
};

const SIZES: Record<NonNullable<PremiumButtonProps['size']>, string> = {
  xs: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  sm: 'px-4 py-2 text-sm rounded-xl gap-2',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3 text-base rounded-2xl gap-2',
  xl: 'px-8 py-4 text-base rounded-2xl gap-2.5',
};

// ─── Component ────────────────────────────────────────────────────────────────
const PremiumButton = React.forwardRef<HTMLButtonElement, PremiumButtonProps>(
  (
    {
      className = '',
      variant = 'primary',
      size = 'md',
      loading = false,
      glow = true,
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;
    const buttonRef = useRef<HTMLButtonElement | null>(null);

    // Magnetic Physics
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const springConfig = { damping: 15, stiffness: 150, mass: 0.1 };
    const springX = useSpring(x, springConfig);
    const springY = useSpring(y, springConfig);

    const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isDisabled) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const centerX = rect.x + rect.width / 2;
      const centerY = rect.y + rect.height / 2;
      const distanceX = e.clientX - centerX;
      const distanceY = e.clientY - centerY;

      x.set(distanceX * 0.2);
      y.set(distanceY * 0.2);

      // Local mouse position for the internal spotlight
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    };

    const handleMouseLeave = () => {
      x.set(0);
      y.set(0);
    };

    // Move useMotionTemplate outside conditional renders (hooks must be unconditional)
    const spotlightBackground = useMotionTemplate`radial-gradient(120px circle at ${mouseX}px ${mouseY}px, rgba(255,255,255,0.1), transparent 100%)`;
    const primarySpotlightBackground = useMotionTemplate`radial-gradient(150px circle at ${mouseX}px ${mouseY}px, rgba(255,255,255,0.4), transparent 100%)`;

    return (
      <motion.button
        ref={(node) => {
          buttonRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        whileTap={!isDisabled ? { scale: 0.96 } : undefined}
        disabled={isDisabled}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ x: springX, y: springY }}
        className={[
          'relative inline-flex items-center justify-center font-semibold border',
          'transition-colors duration-300 cursor-pointer select-none',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50',
          'overflow-hidden group z-10',
          VARIANTS[variant],
          SIZES[size],
          fullWidth ? 'w-full' : '',
          isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {/* Spotlight Effect - only active if not primary to avoid masking black text */}
        {!isDisabled && variant !== 'primary' && (
          <motion.div
            className="absolute inset-0 z-0 pointer-events-none transition-opacity duration-300 opacity-0 group-hover:opacity-100"
            style={{
              background: spotlightBackground,
            }}
          />
        )}
        
        {/* Spotlight Effect for Primary */}
        {!isDisabled && variant === 'primary' && (
          <motion.div
            className="absolute inset-0 z-0 pointer-events-none transition-opacity duration-300 opacity-0 group-hover:opacity-100"
            style={{
              background: primarySpotlightBackground,
              mixBlendMode: 'overlay'
            }}
          />
        )}

        {/* Outer Glow Outline Layer */}
        {!isDisabled && glow && variant === 'primary' && (
          <div className="absolute inset-0 rounded-[inherit] ring-1 ring-white/20 ring-inset pointer-events-none z-10" />
        )}

        {/* Content */}
        <span className="relative z-10 inline-flex items-center gap-[inherit]">
          {loading ? (
            <>
              <Spinner />
              <span>{typeof children === 'string' ? children : 'Loading...'}</span>
            </>
          ) : (
            children
          )}
        </span>
      </motion.button>
    );
  }
);

PremiumButton.displayName = 'PremiumButton';
export default PremiumButton;

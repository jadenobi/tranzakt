import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PremiumGradientTextProps {
  children: React.ReactNode;
  className?: string;
  from?: string;
  to?: string;
}

const PremiumGradientText: React.FC<PremiumGradientTextProps> = ({ 
  children, 
  className,
  from = 'from-emerald-400',
  to = 'to-blue-500'
}) => {
  return (
    <span className={cn(
      'bg-gradient-to-r bg-clip-text text-transparent',
      from,
      to,
      className
    )}>
      {children}
    </span>
  );
};

export default PremiumGradientText;

import React, { useState } from 'react';

interface PremiumInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const PremiumInput = React.forwardRef<HTMLInputElement, PremiumInputProps>(
  ({ className = '', label, error, icon, rightIcon, onFocus, onBlur, ...props }, ref) => {
    const [focused, setFocused] = useState(false);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="block text-xs font-black uppercase text-slate-500 tracking-[0.1em] ml-1">
            {label}
          </label>
        )}
        <div className="relative group">
          {icon && (
            <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200 ${
              focused ? 'text-emerald-400' : 'text-slate-600'
            }`}>
              {icon}
            </div>
          )}

          <input
            ref={ref}
            onFocus={(e) => { setFocused(true); onFocus?.(e); }}
            onBlur={(e) => { setFocused(false); onBlur?.(e); }}
            className={[
              'eb-input',
              icon && 'pl-12',
              rightIcon && 'pr-12',
              error && 'border-rose-500/50 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.12)]',
              className,
            ].filter(Boolean).join(' ')}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600">
              {rightIcon}
            </div>
          )}

          {/* Bottom gradient line on focus */}
          <div
            className={`absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full transition-all duration-300 ${
              focused ? 'w-full opacity-100' : 'w-0 opacity-0'
            }`}
          />
        </div>
        {error && <p className="text-xs text-rose-400 ml-1 font-medium">{error}</p>}
      </div>
    );
  }
);

PremiumInput.displayName = 'PremiumInput';
export default PremiumInput;

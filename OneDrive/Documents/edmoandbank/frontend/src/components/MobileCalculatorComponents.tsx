import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface CalculatorSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  mobileOptimized?: boolean;
}

/**
 * Mobile-optimized calculator slider component
 * Larger touch targets, better visibility, haptic feedback ready
 */
export const CalculatorSlider: React.FC<CalculatorSliderProps> = ({
  label,
  value,
  min,
  max,
  step,
  onChange,
  prefix = '',
  suffix = '',
  mobileOptimized = true,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <motion.div
      className={`w-full ${mobileOptimized ? 'mb-6' : 'mb-4'}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Label and Value Display - Mobile Optimized */}
      <div className="flex justify-between items-center mb-3">
        <label className={`font-semibold text-gray-900 ${mobileOptimized ? 'text-base' : 'text-sm'}`}>
          {label}
        </label>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`font-bold rounded-lg transition ${
            mobileOptimized
              ? 'text-lg px-4 py-2 bg-blue-50'
              : 'text-base px-3 py-1'
          } text-blue-600 hover:bg-blue-100`}
        >
          {prefix}
          {value.toLocaleString()}
          {suffix}
          {mobileOptimized && (isExpanded ? <ChevronUp className="inline ml-1" size={16} /> : <ChevronDown className="inline ml-1" size={16} />)}
        </button>
      </div>

      {/* Enhanced Slider - Mobile Touch Friendly */}
      <div className={`w-full ${mobileOptimized ? 'p-4 bg-gray-50 rounded-lg' : 'p-2'}`}>
        {/* Visual Progress Bar */}
        <div className={`bg-gray-200 rounded-full overflow-hidden mb-3 ${mobileOptimized ? 'h-2' : 'h-1'}`}>
          <motion.div
            className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full"
            style={{ width: `${percent}%` }}
            transition={{ type: 'spring', stiffness: 100 }}
          />
        </div>

        {/* Slider Input - Larger on Mobile */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`w-full accent-blue-600 cursor-pointer ${
            mobileOptimized
              ? 'h-3 appearance-none bg-transparent'
              : 'h-2 appearance-none bg-transparent'
          }`}
          style={{
            WebkitAppearance: 'none',
            appearance: 'none',
          }}
        />

        {/* Min/Max Labels */}
        <div className="flex justify-between text-xs text-gray-500 mt-2">
          <span>{prefix}{min.toLocaleString()}{suffix}</span>
          <span>{prefix}{max.toLocaleString()}{suffix}</span>
        </div>
      </div>

      {/* Quick Adjustment Buttons - Mobile Optimized */}
      {mobileOptimized && (
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => onChange(Math.max(min, value - (max - min) * 0.1))}
            className="flex-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-semibold transition"
          >
            -10%
          </button>
          <button
            onClick={() => onChange(Math.floor((min + max) / 2))}
            className="flex-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-semibold transition"
          >
            Reset
          </button>
          <button
            onClick={() => onChange(Math.min(max, value + (max - min) * 0.1))}
            className="flex-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-semibold transition"
          >
            +10%
          </button>
        </div>
      )}
    </motion.div>
  );
};

interface InputFieldProps {
  label: string;
  value: string | number;
  onChange: (value: string | number) => void;
  type?: string;
  placeholder?: string;
  mobileOptimized?: boolean;
  required?: boolean;
}

/**
 * Mobile-optimized input field component
 * Larger touch targets, proper keyboard handling, mobile first
 */
export const MobileInputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChange,
  type = 'text',
  placeholder = '',
  mobileOptimized = true,
  required = false,
}) => {
  return (
    <motion.div
      className={`w-full ${mobileOptimized ? 'mb-5' : 'mb-3'}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <label className={`block font-semibold text-gray-900 mb-2 ${mobileOptimized ? 'text-base' : 'text-sm'}`}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(type === 'number' ? Number(e.target.value) : e.target.value)}
        placeholder={placeholder}
        required={required}
        className={`w-full border-2 border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 transition focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 ${
          mobileOptimized
            ? 'px-4 py-3 text-base'
            : 'px-3 py-2 text-sm'
        }`}
      />
    </motion.div>
  );
};

interface MobileCalculatorLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  mobileOptimized?: boolean;
}

/**
 * Mobile-optimized calculator layout container
 * Full-width touch targets, vertical stacking, performance optimized
 */
export const MobileCalculatorLayout: React.FC<MobileCalculatorLayoutProps> = ({
  children,
  title,
  subtitle,
  mobileOptimized = true,
}) => {
  return (
    <motion.div
      className={`w-full ${mobileOptimized ? 'min-h-screen' : 'p-4'}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Header - Mobile Optimized */}
      <div className={`${mobileOptimized ? 'sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-4 md:px-6 md:py-6' : 'mb-6'}`}>
        <h2 className={`font-bold text-gray-900 ${mobileOptimized ? 'text-2xl md:text-3xl' : 'text-xl'}`}>
          {title}
        </h2>
        {subtitle && (
          <p className={`text-gray-600 ${mobileOptimized ? 'text-base mt-1' : 'text-sm mt-2'}`}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Content - Mobile Optimized */}
      <div className={`${mobileOptimized ? 'px-4 py-6 md:px-6 md:py-8 max-w-4xl mx-auto' : 'max-w-2xl mx-auto'}`}>
        {children}
      </div>
    </motion.div>
  );
};

interface MobileResultCardProps {
  label: string;
  value: string | number;
  highlight?: boolean;
  breakdown?: Array<{ label: string; value: string | number }>;
}

/**
 * Mobile-optimized result card with breakdowns
 * Large readable text, proper spacing, touch-friendly collapse
 */
export const MobileResultCard: React.FC<MobileResultCardProps> = ({
  label,
  value,
  highlight = false,
  breakdown,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      className={`w-full p-4 md:p-6 rounded-xl transition ${
        highlight
          ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-300'
          : 'bg-gray-50 border-2 border-gray-200'
      }`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className="flex justify-between items-center">
        <div>
          <p className="text-gray-600 text-sm md:text-base mb-1">{label}</p>
          <p className={`font-bold ${highlight ? 'text-blue-600 text-2xl md:text-3xl' : 'text-gray-900 text-xl md:text-2xl'}`}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
        </div>

        {breakdown && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-gray-500 hover:text-gray-700 transition p-2"
          >
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        )}
      </div>

      {/* Breakdown Details */}
      {breakdown && isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-4 pt-4 border-t border-gray-300 space-y-2"
        >
          {breakdown.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center text-sm">
              <span className="text-gray-600">{item.label}</span>
              <span className="font-semibold text-gray-900">
                {typeof item.value === 'number' ? item.value.toLocaleString() : item.value}
              </span>
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
};

/**
 * Export all mobile-optimized components
 */
export const MobileComponents = {
  CalculatorSlider,
  MobileInputField,
  MobileCalculatorLayout,
  MobileResultCard,
};

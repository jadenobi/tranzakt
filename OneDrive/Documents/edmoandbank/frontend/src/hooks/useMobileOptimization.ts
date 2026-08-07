import React, { useEffect, useState } from 'react';

/**
 * Mobile Optimization Utilities
 * Bleeding edge responsive design patterns for EdmoandBank
 */

// Device size breakpoints
export const BREAKPOINTS = {
  xs: 0,      // Mobile
  sm: 640,    // Small tablet
  md: 768,    // Tablet
  lg: 1024,   // Desktop
  xl: 1280,   // Large desktop
  '2xl': 1536 // Extra large
};

// Touch device detection
export const isTouchDevice = (): boolean => {
  return (
    typeof window !== 'undefined' &&
    (navigator.maxTouchPoints > 0 ||
      (navigator as any).msMaxTouchPoints > 0 ||
      'ontouchstart' in window)
  );
};

/**
 * useMobileOptimization Hook
 * Tracks viewport size and provides device detection
 */
export const useMobileOptimization = () => {
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
    isMobile: typeof window !== 'undefined' ? window.innerWidth < 640 : false,
    isTablet: typeof window !== 'undefined' ? 
      window.innerWidth >= 640 && window.innerWidth < 1024 : false,
    isDesktop: typeof window !== 'undefined' ? window.innerWidth >= 1024 : false,
    isLandscape: typeof window !== 'undefined' ? window.innerHeight < window.innerWidth : false,
    isPortrait: typeof window !== 'undefined' ? window.innerHeight > window.innerWidth : false,
    isTouchDevice: isTouchDevice(),
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      setViewport({
        width,
        height,
        isMobile: width < 640,
        isTablet: width >= 640 && width < 1024,
        isDesktop: width >= 1024,
        isLandscape: height < width,
        isPortrait: height > width,
        isTouchDevice: isTouchDevice(),
      });
    };

    const handleOrientationChange = () => {
      handleResize();
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  return viewport;
};

/**
 * useLocalStorage Hook
 * Cache calculator inputs to prevent data loss on mobile
 */
export const useLocalStorage = <T,>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error('LocalStorage error:', error);
    }
  };

  return [storedValue, setValue] as const;
};

/**
 * Touch-friendly input handler
 * Prevents zoom on focus for inputs
 */
export const getTouchFriendlyInputProps = () => ({
  style: {
    fontSize: '16px', // Prevents iOS zoom on focus
  },
  autoCapitalize: 'off' as const,
  autoCorrect: 'off' as const,
});

/**
 * Lazy load images for better mobile performance
 */
export const useLazyLoadImage = (src: string) => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setImageSrc(src);
      setIsLoading(false);
    };
    img.onerror = () => {
      setIsLoading(false);
    };
    img.src = src;
  }, [src]);

  return { imageSrc, isLoading };
};

/**
 * Mobile-optimized number formatting
 */
export const formatCurrencyMobile = (value: number): string => {
  return `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
};

/**
 * Mobile-optimized percentage display
 */
export const formatPercentMobile = (value: number): string => {
  return `${(value).toFixed(2)}%`;
};

/**
 * Smooth scroll to element
 */
export const smoothScrollToElement = (elementId: string) => {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

/**
 * Debounce hook for resize/scroll events
 */
export const useDebounce = <T,>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

/**
 * Throttle hook for high-frequency events
 */
export const useThrottle = <T,>(value: T, limit: number): T => {
  const [throttledValue, setThrottledValue] = useState<T>(value);
  const lastRan = React.useRef<number>(Date.now());

  React.useEffect(() => {
    const handler = setTimeout(() => {
      if (Date.now() - lastRan.current >= limit) {
        setThrottledValue(value);
        lastRan.current = Date.now();
      }
    }, limit - (Date.now() - lastRan.current));

    return () => clearTimeout(handler);
  }, [value, limit]);

  return throttledValue;
};

/**
 * Responsive grid column class generator
 */
export const getGridColsClass = (mobile: number, tablet: number, desktop: number): string => {
  return `grid-cols-${mobile} sm:grid-cols-${tablet} lg:grid-cols-${desktop}`;
};

/**
 * Get touch-friendly button size
 */
export const getTouchButtonSize = (): string => {
  // Minimum 44px for iOS, 48px for Android
  return 'min-h-[48px] min-w-[48px] active:scale-95';
};

/**
 * Performance monitoring hook
 */
export const usePerformanceMonitor = (componentName: string) => {
  useEffect(() => {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      if (endTime - startTime > 100) {
        console.warn(`${componentName} took ${(endTime - startTime).toFixed(2)}ms to render`);
      }
    };
  }, [componentName]);
};

/**
 * Viewport-relative sizing hook
 */
export const useViewportRelativeSize = () => {
  const [size, setSize] = useState({
    vw: typeof window !== 'undefined' ? window.innerWidth : 0,
    vh: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setSize({
        vw: window.innerWidth,
        vh: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
};

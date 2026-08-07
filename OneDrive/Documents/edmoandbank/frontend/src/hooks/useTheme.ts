import React, { createContext, useContext, useEffect } from 'react';
import { create } from 'zustand';

interface ThemeStore {
  isDark: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (isDark: boolean) => void;
}

const useThemeStore = create<ThemeStore>((set) => ({
  isDark: (() => {
    if (typeof window === 'undefined') return false;
    
    const stored = localStorage.getItem('theme-preference');
    if (stored) return stored === 'dark';
    
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  })(),
  
  toggleDarkMode: () => set((state) => {
    const newValue = !state.isDark;
    localStorage.setItem('theme-preference', newValue ? 'dark' : 'light');
    if (newValue) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    return { isDark: newValue };
  }),
  
  setDarkMode: (isDark: boolean) => set(() => {
    localStorage.setItem('theme-preference', isDark ? 'dark' : 'light');
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    return { isDark };
  }),
}));

// Theme context for component tree
interface ThemeContextType {
  isDark: boolean;
  toggleDarkMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }: { children: React.ReactNode }) => {
  const isDark = useThemeStore((state) => state.isDark);
  const toggleDarkMode = useThemeStore((state) => state.toggleDarkMode);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return React.createElement(
    ThemeContext.Provider,
    { value: { isDark, toggleDarkMode } },
    children
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export default useThemeStore;

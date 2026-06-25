'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

interface GlobalStateContextType {
  muted: boolean;
  toggleMute: () => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

const GlobalStateContext = createContext<GlobalStateContextType | undefined>(undefined);

export const GlobalStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [muted, setMuted] = useState(false);
  const [theme, setThemeState] = useState<ThemeMode>('system');

  // Load state from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedSound = localStorage.getItem('differential_sound_effects');
      setMuted(savedSound === 'false');

      const savedTheme = localStorage.getItem('medup_theme') as ThemeMode;
      if (savedTheme) {
        setThemeState(savedTheme);
      }
    }
  }, []);

  // Sync theme changes to document classList
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const applyTheme = (currentTheme: ThemeMode) => {
      const root = window.document.documentElement;
      if (currentTheme === 'dark') {
        root.classList.add('dark');
        root.style.colorScheme = 'dark';
      } else if (currentTheme === 'light') {
        root.classList.remove('dark');
        root.style.colorScheme = 'light';
      } else {
        // system
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        if (mediaQuery.matches) {
          root.classList.add('dark');
          root.style.colorScheme = 'dark';
        } else {
          root.classList.remove('dark');
          root.style.colorScheme = 'light';
        }
      }
    };

    applyTheme(theme);

    // If system theme, listen to changes
    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = (e: MediaQueryListEvent) => {
        const root = window.document.documentElement;
        if (e.matches) {
          root.classList.add('dark');
          root.style.colorScheme = 'dark';
        } else {
          root.classList.remove('dark');
          root.style.colorScheme = 'light';
        }
      };
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [theme]);

  const toggleMute = () => {
    const newMuted = !muted;
    setMuted(newMuted);
    localStorage.setItem('differential_sound_effects', String(!newMuted));
    console.log(`[SOUND] Global audio effects toggled: ${newMuted ? 'Muted' : 'Unmuted'}`);
  };

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    localStorage.setItem('medup_theme', newTheme);
    console.log(`[THEME] Global theme toggled: ${newTheme}`);
  };

  return (
    <GlobalStateContext.Provider value={{ muted, toggleMute, theme, setTheme }}>
      {children}
    </GlobalStateContext.Provider>
  );
};

export const useGlobalState = () => {
  const context = useContext(GlobalStateContext);
  if (!context) {
    throw new Error('useGlobalState must be used within a GlobalStateProvider');
  }
  return context;
};

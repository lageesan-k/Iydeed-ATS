'use client';

import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

export type Appearance = 'light';
export type ResolvedAppearance = 'light';

export type ThemeProviderProps = {
  children: ReactNode;
};

type ThemeContextValue = {
  appearance: Appearance;
  resolvedAppearance: ResolvedAppearance;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <ThemeContext.Provider value={{ appearance: 'light', resolvedAppearance: 'light' }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useTheme must be used within a ThemeProvider.');
  }
  return value;
}

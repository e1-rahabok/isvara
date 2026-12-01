'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { THEME_IDS, type Theme } from '@/site-logic/common/themes';

// The theme list itself lives in site-logic/common/themes.ts (shared with the server-side no-flash whitelist in
// app/layout.tsx); only the published subset is selectable here.

const ThemeCtx = createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({
  theme: 'dark',
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeCtx);

// Default is dark. The no-flash inline script in layout.tsx sets data-theme on <html> before paint;
// here we sync React state from that attribute and own it thereafter.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('dark');

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme') as Theme | null;
    if (current && THEME_IDS.includes(current)) setThemeState(current);
  }, []);

  function setTheme(next: Theme) {
    setThemeState(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('iops:theme', next);
    } catch {}
  }

  return <ThemeCtx.Provider value={{ theme, setTheme }}>{children}</ThemeCtx.Provider>;
}

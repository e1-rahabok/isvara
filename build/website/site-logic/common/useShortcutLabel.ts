'use client';

import { useEffect, useState } from 'react';

// Returns a formatter for the platform's modifier-key label: "Ctrl K" on Windows/Linux, "⌘K" on
// macOS (both ⌘I/⌘K and Ctrl+I/Ctrl+K already trigger the shortcuts — see SiteHeader). Defaults to
// Ctrl for the server and first client render, then corrects to ⌘ after mount on a Mac, so there is
// no hydration mismatch — only a one-frame label swap for Mac users.
export function useShortcutLabel(): (letter: string) => string {
  const [isMac, setIsMac] = useState(false);
  useEffect(() => {
    const p = typeof navigator !== 'undefined' ? navigator.platform || navigator.userAgent : '';
    setIsMac(/Mac|iPhone|iPad|iPod/i.test(p));
  }, []);
  return (letter: string) => (isMac ? `⌘${letter}` : `Ctrl ${letter}`);
}

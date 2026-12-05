// The theme registry — one source of truth for which themes are selectable, shared by server and
// client code: app/layout.tsx builds its pre-paint whitelist from THEME_IDS and ThemeProvider guards
// state with it. `id` is the data-theme value (and its CSS block in globals.css).

// The published themes.
const BASE_THEMES = [
  { id: 'dark', label: 'Dark', swatch: '#35e3a1', tag: 'The Isvara default' },
  { id: 'light', label: 'Light', swatch: '#0a805a', tag: 'For daylight operations' },
] as const;

export type ThemeDef = (typeof BASE_THEMES)[number];
export type Theme = ThemeDef['id'];

export const THEMES: readonly ThemeDef[] = BASE_THEMES;
export const THEME_IDS: readonly Theme[] = THEMES.map((t) => t.id);

/**
 * Shared theme color constants.
 *
 * These hex values must stay in sync with the CSS custom properties
 * in globals.css (html.dark / html.light blocks). They are imported
 * by the flash-prevention inline script in layout.tsx and by the
 * ThemeProvider so there is a single source of truth for the JS side.
 */

export const THEME_COLORS = {
  dark: {
    /** Primary background — sampled from logo corner pixels */
    background: "#000b20",
    /** Light text — warm parchment */
    foreground: "#e8dcc4",
  },
  light: {
    /** Primary background — warm parchment */
    background: "#f7f3ed",
    /** Dark text — deep ink brown */
    foreground: "#1a1510",
  },
} as const;

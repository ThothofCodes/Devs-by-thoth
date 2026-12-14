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
    /** Primary background */
    background: "#141824",
    /** Light text, warm cream */
    foreground: "#e8e4d8",
  },
  light: {
    /** Primary background, pale steel blue */
    background: "#e8ecf4",
    /** Text, ink */
    foreground: "#1a2030",
  },
} as const;

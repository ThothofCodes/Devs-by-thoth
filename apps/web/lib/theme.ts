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
    /** Primary background, matte steel blue */
    background: "#11151f",
    /** Light text, warm cream */
    foreground: "#ece6d9",
  },
  light: {
    /** Primary background, pale steel blue */
    background: "#e9edf3",
    /** Text, ink */
    foreground: "#171d2a",
  },
} as const;

/**
 * Theme color system.
 *
 * One module owns the palette defaults, storage and DOM application for
 * both light and dark mode. The ThemeProvider and ColorPicker both use it,
 * so a colour change stays in sync everywhere.
 *
 * The CSS custom properties in globals.css stay the source of truth for the
 * built-in palette. We only set inline overrides when the user customises.
 */

export type ThemeName = "light" | "dark";

export type ThemeColors = {
  background: string;
  foreground: string;
  raised: string;
  dimText: string;
};

/** Fired on window whenever a stored palette changes. */
export const COLOR_CHANGE_EVENT = "colors-change";

const STORAGE_PREFIX = "custom-colors-";
const LEGACY_LIGHT_KEY = "custom-light-colors";

/** Built-in palettes. Keep in sync with globals.css. */
export const DEFAULT_COLORS: Record<ThemeName, ThemeColors> = {
  dark: {
    background: "#11151f",
    foreground: "#ece6d9",
    raised: "#1a2030",
    dimText: "#8d95a8",
  },
  light: {
    background: "#e9edf3",
    foreground: "#171d2a",
    raised: "#dbe1eb",
    dimText: "#57617a",
  },
};

function storageKey(theme: ThemeName) {
  return `${STORAGE_PREFIX}${theme}`;
}

export function getStoredColors(theme: ThemeName): ThemeColors | null {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      localStorage.getItem(storageKey(theme)) ??
      (theme === "light" ? localStorage.getItem(LEGACY_LIGHT_KEY) : null);
    return raw ? (JSON.parse(raw) as ThemeColors) : null;
  } catch {
    return null;
  }
}

export function storeColors(theme: ThemeName, colors: ThemeColors): void {
  try {
    localStorage.setItem(storageKey(theme), JSON.stringify(colors));
  } catch {
    // localStorage may be unavailable
  }
}

export function clearColors(theme: ThemeName): void {
  try {
    localStorage.removeItem(storageKey(theme));
    if (theme === "light") localStorage.removeItem(LEGACY_LIGHT_KEY);
  } catch {
    // localStorage may be unavailable
  }
}

function setOverrides(colors: ThemeColors): void {
  const root = document.documentElement;
  root.style.setProperty("--color-obsidian", colors.background);
  root.style.setProperty("--color-obsidian-raised", colors.raised);
  root.style.setProperty("--color-papyrus", colors.foreground);
  root.style.setProperty("--color-papyrus-dim", colors.dimText);
}

function clearOverrides(): void {
  const root = document.documentElement;
  root.style.removeProperty("--color-obsidian");
  root.style.removeProperty("--color-obsidian-raised");
  root.style.removeProperty("--color-papyrus");
  root.style.removeProperty("--color-papyrus-dim");
}

/**
 * Apply the stored palette for a theme, or fall back to the built-in CSS
 * palette. Also keeps the browser theme-color meta tag in sync.
 */
export function applyThemeColors(theme: ThemeName): void {
  if (typeof document === "undefined") return;
  const custom = getStoredColors(theme);
  if (custom) setOverrides(custom);
  else clearOverrides();

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", (custom ?? DEFAULT_COLORS[theme]).background);
  }
}

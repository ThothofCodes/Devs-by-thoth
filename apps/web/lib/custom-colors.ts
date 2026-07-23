/**
 * Custom light mode color utilities.
 *
 * Shared between ColorPicker component and ThemeProvider
 * to avoid code duplication.
 */

export type CustomColors = {
  background: string;
  foreground: string;
  raised: string;
  dimText: string;
};

const STORAGE_KEY = "custom-light-colors";

export const DEFAULT_LIGHT_COLORS: CustomColors = {
  background: "#E8F4FD",
  foreground: "#000000",
  raised: "#D6ECF9",
  dimText: "#333333",
};

export function getStoredColors(): CustomColors | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // localStorage may be unavailable or corrupted
  }
  return null;
}

export function storeColors(colors: CustomColors): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(colors));
  } catch {
    // localStorage may be unavailable or corrupted
  }
}

export function applyCustomColors(colors: CustomColors): void {
  const root = document.documentElement;
  root.style.setProperty("--color-obsidian", colors.background);
  root.style.setProperty("--color-obsidian-raised", colors.raised);
  root.style.setProperty("--color-papyrus", colors.foreground);
  root.style.setProperty("--color-papyrus-dim", colors.dimText);

  // Update meta theme-color
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", colors.background);
  }
}

export function resetCustomColors(): void {
  const root = document.documentElement;
  root.style.removeProperty("--color-obsidian");
  root.style.removeProperty("--color-obsidian-raised");
  root.style.removeProperty("--color-papyrus");
  root.style.removeProperty("--color-papyrus-dim");
  localStorage.removeItem(STORAGE_KEY);
}

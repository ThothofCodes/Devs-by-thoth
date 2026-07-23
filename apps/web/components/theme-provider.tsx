"use client";

import { createContext, useContext, useCallback, useEffect, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

type CustomColors = {
  background: string;
  foreground: string;
  raised: string;
  dimText: string;
};

const THEME_EVENT = "theme-change";
const COLORS_STORAGE_KEY = "custom-light-colors";

const ThemeContext = createContext<{
  theme: Theme;
  toggle: () => void;
}>({ theme: "dark", toggle: () => {} });

export function useTheme() {
  return useContext(ThemeContext);
}

function readTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function subscribeTheme(callback: () => void) {
  const handler = () => callback();
  window.addEventListener(THEME_EVENT, handler);
  return () => window.removeEventListener(THEME_EVENT, handler);
}

function applyCustomColors(colors: CustomColors): void {
  const root = document.documentElement;
  root.style.setProperty("--color-obsidian", colors.background);
  root.style.setProperty("--color-obsidian-raised", colors.raised);
  root.style.setProperty("--color-papyrus", colors.foreground);
  root.style.setProperty("--color-papyrus-dim", colors.dimText);
}

function getStoredColors(): CustomColors | null {
  try {
    const stored = localStorage.getItem(COLORS_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // localStorage may be unavailable or corrupted
  }
  return null;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  /* useSyncExternalStore handles the server/client split correctly:
     - Server snapshot always returns "dark" (matches the <html> class)
     - Client snapshot reads localStorage / system preference
     - No hydration mismatch, no setState-in-effect needed. */
  const theme = useSyncExternalStore<Theme>(subscribeTheme, readTheme, () => "dark");

  /* Sync class + localStorage + theme-color meta whenever theme changes.
     This useEffect updates external systems (DOM), which is the
     documented correct use of useEffect — it does NOT call setState. */
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
      // Reset custom colors in dark mode
      root.style.removeProperty("--color-obsidian");
      root.style.removeProperty("--color-obsidian-raised");
      root.style.removeProperty("--color-papyrus");
      root.style.removeProperty("--color-papyrus-dim");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
      // Apply custom colors if stored
      const customColors = getStoredColors();
      if (customColors) {
        applyCustomColors(customColors);
      }
    }
    localStorage.setItem("theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const customColors = getStoredColors();
      const bgColor =
        theme === "dark"
          ? "#000b20"
          : customColors?.background || "#E8F4FD";
      meta.setAttribute("content", bgColor);
    }
  }, [theme]);

  const toggle = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    window.dispatchEvent(new Event(THEME_EVENT));
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

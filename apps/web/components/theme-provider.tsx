"use client";

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useSyncExternalStore,
} from "react";
import {
  applyThemeColors,
  COLOR_CHANGE_EVENT,
  type ThemeName,
} from "@/lib/custom-colors";

type Theme = ThemeName;

const THEME_EVENT = "theme-change";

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

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  /* useSyncExternalStore handles the server/client split:
     server snapshot is always "dark", the client reads storage. */
  const theme = useSyncExternalStore<Theme>(
    subscribeTheme,
    readTheme,
    () => "dark",
  );

  /* Sync the class, storage, palette and meta tag whenever the theme
     changes. This only touches the DOM, never React state. */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    localStorage.setItem("theme", theme);
    applyThemeColors(theme);
  }, [theme]);

  /* Re-apply the active palette when the ColorPicker changes one. */
  useEffect(() => {
    const handler = () => applyThemeColors(theme);
    window.addEventListener(COLOR_CHANGE_EVENT, handler);
    return () => window.removeEventListener(COLOR_CHANGE_EVENT, handler);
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

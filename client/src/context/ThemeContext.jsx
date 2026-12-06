import { createContext, useEffect, useMemo, useState, useCallback } from "react";

const STORAGE_KEY = "repolens-theme";
const VALID_MODES = ["light", "dark", "system"];

const ThemeContext = createContext(null);

function getSystemTheme() {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getInitialPreference() {
  if (typeof window === "undefined") return "dark";
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (VALID_MODES.includes(stored)) return stored;
  } catch {
    // ignore storage access issues
  }
  return "dark";
}

function applyThemeToDOM(preference, resolved) {
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.setAttribute("data-theme-preference", preference);
  root.classList.toggle("dark", resolved === "dark");
  root.classList.toggle("light", resolved === "light");
  root.style.colorScheme = resolved;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialPreference);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  const resolvedTheme = theme === "system" ? systemTheme : theme;

  // Listen for OS color-scheme changes
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => setSystemTheme(e.matches ? "dark" : "light");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  // Apply and persist theme whenever preference or system theme changes
  useEffect(() => {
    applyThemeToDOM(theme, resolvedTheme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme, resolvedTheme]);

  const setTheme = useCallback((nextTheme) => {
    if (VALID_MODES.includes(nextTheme)) {
      setThemeState(nextTheme);
    }
  }, []);

  const cycleTheme = useCallback(() => {
    setThemeState((prev) => {
      const idx = VALID_MODES.indexOf(prev);
      return VALID_MODES[(idx + 1) % VALID_MODES.length];
    });
  }, []);

  const themeTokens = useMemo(() => {
    const isDark = resolvedTheme === "dark";
    return {
      isDark,
      bg: isDark ? "#111310" : "#F0EBDD",
      surface: isDark ? "#181B16" : "#FAF8F2",
      elevated: isDark ? "#292D25" : "#EAE4D5",
      border: isDark ? "#34372F" : "#CFC8B6",
      text: isDark ? "#F0EBDD" : "#111310",
      muted: isDark ? "#B4B0A2" : "#46493F",
      accent: isDark ? "#D5FF45" : "#34372F",
      signal: "#D5FF45",
      orange: isDark ? "#E47C50" : "#C95E32",
      violet: isDark ? "#7772B8" : "#5D579E",
      success: isDark ? "#4ADE80" : "#15803D",
      warning: isDark ? "#EAB308" : "#A16207",
      danger: isDark ? "#EF4444" : "#C82828",
      info: isDark ? "#7772B8" : "#5D579E",
      grid: isDark ? "rgba(240, 235, 221, 0.05)" : "rgba(17, 19, 16, 0.06)",
    };
  }, [resolvedTheme]);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      isDark: resolvedTheme === "dark",
      setTheme,
      cycleTheme,
      tokens: themeTokens,
    }),
    [theme, resolvedTheme, setTheme, cycleTheme, themeTokens]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export default ThemeContext;

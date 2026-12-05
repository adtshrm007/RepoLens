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
      bg: isDark ? "#050508" : "#F6F7F9",
      surface: isDark ? "#0B0C12" : "#FFFFFF",
      elevated: isDark ? "#151824" : "#F0F1F5",
      border: isDark ? "rgba(255, 255, 255, 0.10)" : "#E3E5EB",
      text: isDark ? "#F4F4F8" : "#111218",
      muted: isDark ? "rgba(244, 244, 248, 0.56)" : "#5B5E6B",
      accent: isDark ? "#A78BFA" : "#7654D6",
      success: isDark ? "#22C55E" : "#16A34A",
      warning: isDark ? "#F59E0B" : "#D97706",
      danger: isDark ? "#EF4444" : "#DC2626",
      info: isDark ? "#60A5FA" : "#2563EB",
      grid: isDark ? "rgba(255, 255, 255, 0.03)" : "rgba(17, 18, 24, 0.06)",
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

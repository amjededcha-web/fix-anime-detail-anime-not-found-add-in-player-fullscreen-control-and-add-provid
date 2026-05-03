import { useTheme } from "next-themes";

export function useThemePreference() {
  const { theme: _theme, setTheme: _setTheme } = useTheme();

  // Force dark mode - do not allow toggling
  const toggleTheme = () => {
    // No-op: theme is forced to dark
  };

  return {
    theme: "dark",
    setTheme: () => {}, // No-op
    toggleTheme,
    isDark: true,
    isLight: false,
  };
}

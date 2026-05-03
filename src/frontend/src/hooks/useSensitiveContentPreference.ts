import { useEffect, useState } from "react";

const STORAGE_KEY = "anime-sensitive-content-preference";

export function useSensitiveContentPreference() {
  const [showSensitiveWarnings, setShowSensitiveWarnings] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored !== null ? stored === "true" : true;
  });

  // Also expose as showSensitiveContent for backward compatibility
  const showSensitiveContent = !showSensitiveWarnings;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, showSensitiveWarnings.toString());
  }, [showSensitiveWarnings]);

  const toggleSensitiveWarnings = () => {
    setShowSensitiveWarnings((prev) => !prev);
  };

  const toggleSensitiveContent = () => {
    setShowSensitiveWarnings((prev) => !prev);
  };

  return {
    showSensitiveWarnings,
    showSensitiveContent,
    setShowSensitiveWarnings,
    toggleSensitiveWarnings,
    toggleSensitiveContent,
  };
}

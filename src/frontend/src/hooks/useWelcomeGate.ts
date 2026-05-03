import { useEffect, useState } from "react";

const WELCOME_GATE_KEY = "anime_app_entered";

export function useWelcomeGate() {
  const [hasEntered, setHasEntered] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(WELCOME_GATE_KEY);
      return stored === "true";
    } catch {
      return false;
    }
  });

  const enter = () => {
    try {
      localStorage.setItem(WELCOME_GATE_KEY, "true");
      setHasEntered(true);
    } catch (error) {
      console.error("Failed to save welcome gate state:", error);
      setHasEntered(true);
    }
  };

  const reset = () => {
    try {
      localStorage.removeItem(WELCOME_GATE_KEY);
      setHasEntered(false);
    } catch (error) {
      console.error("Failed to reset welcome gate state:", error);
    }
  };

  return { hasEntered, enter, reset };
}

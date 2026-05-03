import { useEffect, useState } from "react";
import { getUserScopedKey } from "../utils/authCache";
import { useInternetIdentity } from "./useInternetIdentity";

export interface ExtendedSettings {
  preferredQuality: string;
  playbackSpeed: number;
  autoResume: boolean;
  autoPlayNext: boolean;
  subtitleFontSize: "small" | "medium" | "large";
  subtitleBackground: "none" | "semi" | "opaque";
  subtitleSyncOffset: number;
  useExternalPlayer: boolean;
}

const DEFAULTS: ExtendedSettings = {
  preferredQuality: "720p",
  playbackSpeed: 1,
  autoResume: true,
  autoPlayNext: false,
  subtitleFontSize: "medium",
  subtitleBackground: "semi",
  subtitleSyncOffset: 0,
  useExternalPlayer: false,
};

export function useExtendedSettings() {
  const { identity } = useInternetIdentity();
  const [settings, setSettings] = useState<ExtendedSettings>(DEFAULTS);

  const principalId = identity?.getPrincipal().toString() || "guest";
  const storageKey = getUserScopedKey("extendedSettings", principalId);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSettings({ ...DEFAULTS, ...parsed });
      }
    } catch (err) {
      console.error("Failed to load extended settings:", err);
    }
  }, [storageKey]);

  const updateSettings = (updates: Partial<ExtendedSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    try {
      localStorage.setItem(storageKey, JSON.stringify(newSettings));
    } catch (err) {
      console.error("Failed to save extended settings:", err);
    }
  };

  return { settings, updateSettings };
}

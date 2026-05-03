import { useEffect, useState } from "react";
import { useInternetIdentity } from "./useInternetIdentity";

interface TvDevice {
  id: string;
  name: string;
}

const STORAGE_KEY = "tvDevices";
const PREFERRED_KEY = "preferredTvDevice";

export function useTvDevices() {
  const { identity } = useInternetIdentity();
  const [devices, setDevices] = useState<TvDevice[]>([]);
  const [preferredDeviceId, setPreferredDeviceId] = useState<string | null>(
    null,
  );

  const getStorageKey = (key: string) => {
    const principal = identity?.getPrincipal().toString() || "guest";
    return `${key}_${principal}`;
  };

  // Load devices from localStorage
  // biome-ignore lint/correctness/useExhaustiveDependencies: getStorageKey is stable
  useEffect(() => {
    try {
      const storedDevices = localStorage.getItem(getStorageKey(STORAGE_KEY));
      const storedPreferred = localStorage.getItem(
        getStorageKey(PREFERRED_KEY),
      );

      if (storedDevices) {
        setDevices(JSON.parse(storedDevices));
      }
      if (storedPreferred) {
        setPreferredDeviceId(storedPreferred);
      }
    } catch (error) {
      console.error("Failed to load TV devices:", error);
    }
  }, [identity]);

  const saveDevices = (newDevices: TvDevice[]) => {
    try {
      localStorage.setItem(
        getStorageKey(STORAGE_KEY),
        JSON.stringify(newDevices),
      );
      setDevices(newDevices);
    } catch (error) {
      console.error("Failed to save TV devices:", error);
    }
  };

  const addDevice = (name: string) => {
    const newDevice: TvDevice = {
      id: Date.now().toString(),
      name: name.trim(),
    };
    saveDevices([...devices, newDevice]);
  };

  const removeDevice = (id: string) => {
    saveDevices(devices.filter((d) => d.id !== id));
    if (preferredDeviceId === id) {
      setPreferredDevice(null);
    }
  };

  const setPreferredDevice = (id: string | null) => {
    try {
      if (id) {
        localStorage.setItem(getStorageKey(PREFERRED_KEY), id);
      } else {
        localStorage.removeItem(getStorageKey(PREFERRED_KEY));
      }
      setPreferredDeviceId(id);
    } catch (error) {
      console.error("Failed to set preferred device:", error);
    }
  };

  const getPreferredDevice = (): TvDevice | null => {
    if (!preferredDeviceId) return null;
    return devices.find((d) => d.id === preferredDeviceId) || null;
  };

  return {
    devices,
    preferredDeviceId,
    addDevice,
    removeDevice,
    setPreferredDevice,
    getPreferredDevice,
  };
}

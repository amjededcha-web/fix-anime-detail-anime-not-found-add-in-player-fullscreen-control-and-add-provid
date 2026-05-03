import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "./useInternetIdentity";

interface ReminderData {
  animeId: string;
  title: string;
  airTime: bigint;
  notified: boolean;
}

const STORAGE_KEY = "upcomingReminders";

export function useUpcomingReminders() {
  const { identity } = useInternetIdentity();
  const [reminders, setReminders] = useState<Map<string, ReminderData>>(
    new Map(),
  );

  const getStorageKey = () => {
    const principal = identity?.getPrincipal().toString() || "guest";
    return `${STORAGE_KEY}_${principal}`;
  };

  // Load reminders from localStorage
  // biome-ignore lint/correctness/useExhaustiveDependencies: getStorageKey is stable
  useEffect(() => {
    try {
      const stored = localStorage.getItem(getStorageKey());
      if (stored) {
        const data: Array<[string, ReminderData]> = JSON.parse(stored);
        setReminders(new Map(data));
      }
    } catch (error) {
      console.error("Failed to load reminders:", error);
    }
  }, [identity]);

  // Save reminders to localStorage
  const saveReminders = (newReminders: Map<string, ReminderData>) => {
    try {
      const data = Array.from(newReminders.entries());
      localStorage.setItem(getStorageKey(), JSON.stringify(data));
    } catch (error) {
      console.error("Failed to save reminders:", error);
    }
  };

  // Check for due reminders
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional deps
  useEffect(() => {
    const checkReminders = () => {
      const now = Date.now();
      const updated = new Map(reminders);
      let hasChanges = false;

      reminders.forEach((reminder, animeId) => {
        const airTime = Number(reminder.airTime) / 1000000;
        if (!reminder.notified && airTime <= now) {
          toast.info(`بدأ عرض: ${reminder.title}`, {
            duration: 10000,
          });
          updated.set(animeId, { ...reminder, notified: true });
          hasChanges = true;
        }
      });

      if (hasChanges) {
        setReminders(updated);
        saveReminders(updated);
      }
    };

    const interval = setInterval(checkReminders, 10000); // Check every 10 seconds
    checkReminders(); // Check immediately

    return () => clearInterval(interval);
  }, [reminders]);

  const toggleReminder = (animeId: string, title: string, airTime: bigint) => {
    const updated = new Map(reminders);

    if (updated.has(animeId)) {
      updated.delete(animeId);
      toast.success("تم إلغاء التذكير");
    } else {
      updated.set(animeId, { animeId, title, airTime, notified: false });
      toast.success("تم إضافة التذكير");
    }

    setReminders(updated);
    saveReminders(updated);
  };

  return {
    reminders,
    toggleReminder,
  };
}

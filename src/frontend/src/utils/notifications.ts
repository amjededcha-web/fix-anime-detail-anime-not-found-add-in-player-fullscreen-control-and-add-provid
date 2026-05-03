// In-app notification utilities (no Push API)

const NOTIFIED_EPISODES_KEY = "one-anime-notified-episodes";
const NOTIFICATION_HISTORY_KEY = "zenx_notification_history";
const NOTIFICATION_PREFS_KEY = "zenx_notification_prefs";

export interface AppNotification {
  id: string;
  type: "new_episode" | "download_complete" | "system";
  title: string;
  body: string;
  timestamp: number;
  read: boolean;
  animeId?: string;
  episodeId?: string;
}

export interface NotificationPrefs {
  newEpisode: boolean;
  downloadComplete: boolean;
  systemNotifications: boolean;
  sound: boolean;
}

interface NotifiedEpisode {
  animeId: string;
  episodeNumber: number;
  timestamp: number;
}

export async function requestNotificationPermission(): Promise<boolean> {
  return false; // In-app only
}

export async function showNewEpisodeNotification(
  animeTitle: string,
  episodeNumber: number,
  fallbackToast?: (message: string) => void,
): Promise<void> {
  const message = `حلقة جديدة: ${animeTitle} - الحلقة ${episodeNumber}`;
  addNotification({ type: "new_episode", title: "حلقة جديدة", body: message });
  if (fallbackToast) fallbackToast(message);
}

export function wasEpisodeNotified(
  animeId: string,
  episodeNumber: number,
): boolean {
  try {
    const stored = localStorage.getItem(NOTIFIED_EPISODES_KEY);
    if (!stored) return false;
    const notified: NotifiedEpisode[] = JSON.parse(stored);
    return notified.some(
      (item) =>
        item.animeId === animeId && item.episodeNumber === episodeNumber,
    );
  } catch {
    return false;
  }
}

export function markEpisodeAsNotified(
  animeId: string,
  episodeNumber: number,
): void {
  try {
    const stored = localStorage.getItem(NOTIFIED_EPISODES_KEY);
    const notified: NotifiedEpisode[] = stored ? JSON.parse(stored) : [];
    notified.push({ animeId, episodeNumber, timestamp: Date.now() });
    localStorage.setItem(
      NOTIFIED_EPISODES_KEY,
      JSON.stringify(notified.slice(-100)),
    );
  } catch (err) {
    console.error("Failed to mark episode as notified:", err);
  }
}

export function getNotificationHistory(): AppNotification[] {
  try {
    const stored = localStorage.getItem(NOTIFICATION_HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function addNotification(
  partial: Omit<AppNotification, "id" | "timestamp" | "read">,
): AppNotification {
  const notification: AppNotification = {
    ...partial,
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    timestamp: Date.now(),
    read: false,
  };
  try {
    const existing = getNotificationHistory();
    const updated = [notification, ...existing].slice(0, 50);
    localStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to add notification:", err);
  }
  return notification;
}

export function markAllNotificationsRead(): void {
  try {
    const existing = getNotificationHistory();
    const updated = existing.map((n) => ({ ...n, read: true }));
    localStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to mark notifications read:", err);
  }
}

export function clearAllNotifications(): void {
  try {
    localStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify([]));
  } catch {
    // ignore
  }
}

export function getUnreadCount(): number {
  return getNotificationHistory().filter((n) => !n.read).length;
}

export interface NotificationPrefsShape {
  newEpisode: boolean;
  downloadComplete: boolean;
  systemNotifications: boolean;
  sound: boolean;
}

const DEFAULT_PREFS: NotificationPrefsShape = {
  newEpisode: true,
  downloadComplete: true,
  systemNotifications: true,
  sound: false,
};

export function getNotificationPrefs(): NotificationPrefsShape {
  try {
    const stored = localStorage.getItem(NOTIFICATION_PREFS_KEY);
    return stored ? { ...DEFAULT_PREFS, ...JSON.parse(stored) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveNotificationPrefs(
  prefs: Partial<NotificationPrefsShape>,
): void {
  try {
    const current = getNotificationPrefs();
    localStorage.setItem(
      NOTIFICATION_PREFS_KEY,
      JSON.stringify({ ...current, ...prefs }),
    );
  } catch (err) {
    console.error("Failed to save notification prefs:", err);
  }
}

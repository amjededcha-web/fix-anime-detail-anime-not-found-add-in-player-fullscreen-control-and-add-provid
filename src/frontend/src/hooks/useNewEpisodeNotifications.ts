import { useEffect } from "react";
import { toast } from "sonner";
import {
  markEpisodeAsNotified,
  showNewEpisodeNotification,
  wasEpisodeNotified,
} from "../utils/notifications";
import { useInternetIdentity } from "./useInternetIdentity";
import { useGetFavorites } from "./useQueries";
import { useGetUserSettings } from "./useUserSettings";

export function useNewEpisodeNotifications() {
  const { identity } = useInternetIdentity();
  const { data: userSettings } = useGetUserSettings();
  const { data: favorites = [] } = useGetFavorites();

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional deps
  useEffect(() => {
    // Only check if user is authenticated and has notifications enabled
    if (!identity || !userSettings?.notificationsEnabled) {
      return;
    }

    // Check for new episodes in favorited anime
    // This is a placeholder - in a real implementation, you would:
    // 1. Fetch latest metadata for favorited anime
    // 2. Compare with previously notified episodes
    // 3. Send notifications for new episodes

    // For now, we just set up the infrastructure
    // The actual checking would happen after metadata refresh
  }, [identity, userSettings, favorites]);

  return null;
}

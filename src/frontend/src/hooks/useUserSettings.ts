import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UserSettings } from "../types/backendTypes";
import { useActor } from "./useActor";
import { useOnlineStatus } from "./useOnlineStatus";

export function useGetUserSettings() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserSettings | null>({
    queryKey: ["userSettings"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getUserSettings();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

export function useUpdateUserSettings() {
  const { actor } = useActor();
  const { isOnline } = useOnlineStatus();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: {
      showSensitiveContent: boolean;
      notificationsEnabled: boolean;
    }) => {
      if (!actor) throw new Error("Actor not available");
      if (!isOnline) throw new Error("Offline");
      return actor.updateUserSettings(
        settings.showSensitiveContent,
        settings.notificationsEnabled,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userSettings"] });
    },
    onError: (error: any) => {
      // Non-blocking error handling
      const errorMsg = error?.message || "";
      if (errorMsg.includes("Offline") || !navigator.onLine) {
        console.log("Settings update skipped: offline");
      } else if (
        errorMsg.includes("Unauthorized") ||
        errorMsg.includes("delegation")
      ) {
        console.log("Settings update skipped: auth error");
      } else {
        console.error("Failed to update settings:", error);
      }
    },
  });
}

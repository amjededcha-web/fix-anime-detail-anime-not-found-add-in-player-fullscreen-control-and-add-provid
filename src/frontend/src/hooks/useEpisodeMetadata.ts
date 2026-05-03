import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";
import { useOnlineStatus } from "./useOnlineStatus";

/**
 * Hook to trigger episode metadata refresh
 * Note: Backend does not currently support metadata refresh endpoint
 * This is a placeholder for future implementation
 */
export function useRefreshMetadata() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const { isOnline } = useOnlineStatus();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      if (!identity)
        throw new Error("Must be authenticated to refresh metadata");
      if (!isOnline) throw new Error("لا يوجد اتصال بالإنترنت");

      // Backend does not currently expose a metadata refresh endpoint
      // This would call actor.triggerMetadataRefresh() when available
      console.log(
        "Metadata refresh requested (backend endpoint not yet implemented)",
      );
    },
    onSuccess: () => {
      // Invalidate relevant queries to trigger re-fetch
      queryClient.invalidateQueries({ queryKey: ["homeLatestEpisodes"] });
      queryClient.invalidateQueries({ queryKey: ["weeklySchedule"] });
    },
    onError: (error: any) => {
      console.error("Metadata refresh failed:", error);
    },
  });
}

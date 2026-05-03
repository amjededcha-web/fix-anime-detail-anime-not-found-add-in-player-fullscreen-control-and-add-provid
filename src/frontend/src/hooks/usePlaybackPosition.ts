import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PlaybackPosition } from "../types/backendTypes";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";
import { useOnlineStatus } from "./useOnlineStatus";

export function useGetPlaybackPosition(animeId: string, episodeId: string) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<PlaybackPosition | null>({
    queryKey: ["playbackPosition", animeId, episodeId],
    queryFn: async () => {
      if (!actor || !identity) return null;
      try {
        return await actor.getPlaybackPosition(animeId, episodeId);
      } catch (error: any) {
        const errorMsg = error?.message || error?.toString() || "";
        if (
          errorMsg.includes("Unauthorized") ||
          errorMsg.includes("delegation")
        ) {
          return null;
        }
        console.error("Failed to fetch playback position:", error);
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!identity,
    retry: false,
  });
}

export function useGetAllPlaybackPositions() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<PlaybackPosition[]>({
    queryKey: ["allPlaybackPositions"],
    queryFn: async () => {
      if (!actor || !identity) return [];
      try {
        return await actor.getAllPlaybackPositions();
      } catch (error: any) {
        const errorMsg = error?.message || error?.toString() || "";
        if (
          errorMsg.includes("Unauthorized") ||
          errorMsg.includes("delegation")
        ) {
          return [];
        }
        console.error("Failed to fetch all playback positions:", error);
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!identity,
    retry: false,
  });
}

export function useUpsertPlaybackPosition() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const { isOnline } = useOnlineStatus();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      animeId,
      episodeId,
      seconds,
    }: { animeId: string; episodeId: string; seconds: number }) => {
      if (!actor) throw new Error("Actor not available");
      if (!identity) throw new Error("Must be authenticated");
      if (!isOnline) throw new Error("Offline");

      return actor.upsertPlaybackPosition(
        animeId,
        episodeId,
        BigInt(Math.floor(seconds)),
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["playbackPosition", variables.animeId, variables.episodeId],
      });
      queryClient.invalidateQueries({
        queryKey: ["allPlaybackPositions"],
      });
    },
    onError: (error: any) => {
      const errorMsg = error?.message || error?.toString() || "";
      if (
        errorMsg.includes("Unauthorized") ||
        errorMsg.includes("delegation") ||
        errorMsg.includes("Offline")
      ) {
        console.log("Playback position save skipped:", errorMsg);
      } else {
        console.error("Failed to save playback position:", error);
      }
    },
  });
}

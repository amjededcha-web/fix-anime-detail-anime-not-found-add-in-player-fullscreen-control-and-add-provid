import { useQuery } from "@tanstack/react-query";
import type { PlaybackPosition } from "../types/backendTypes";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";
import { useGetWatchedEpisodes } from "./useWatchedEpisodes";

export interface WatchStatistics {
  startedAnimeCount: number;
  completedAnimeCount: number;
  totalWatchedEpisodes: number;
}

export function useWatchStatistics() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const { data: watchedEpisodes = [] } = useGetWatchedEpisodes();

  return useQuery<WatchStatistics>({
    queryKey: [
      "watchStatistics",
      identity?.getPrincipal().toString(),
      watchedEpisodes.length,
    ],
    queryFn: async () => {
      if (!actor || !identity) {
        return {
          startedAnimeCount: 0,
          completedAnimeCount: 0,
          totalWatchedEpisodes: 0,
        };
      }

      // Get all playback positions to determine started anime
      const positions: PlaybackPosition[] =
        await actor.getAllPlaybackPositions();

      // Extract unique anime IDs from watched episodes
      const animeEpisodeCounts = watchedEpisodes.reduce(
        (acc, episodeKey) => {
          const animeId = episodeKey.split(":")[0] || episodeKey;
          acc[animeId] = (acc[animeId] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );

      // Count completed anime (watched >= 12 episodes)
      const completedAnimeCount = Object.values(animeEpisodeCounts).filter(
        (count) => count >= 12,
      ).length;

      // Count started anime (unique anime IDs from positions)
      const startedAnimeIds = new Set(positions.map((p) => p.animeId));
      const startedAnimeCount = startedAnimeIds.size;

      return {
        startedAnimeCount,
        completedAnimeCount,
        totalWatchedEpisodes: watchedEpisodes.length,
      };
    },
    enabled: !!actor && !actorFetching && !!identity,
    staleTime: 1000 * 60 * 5,
  });
}

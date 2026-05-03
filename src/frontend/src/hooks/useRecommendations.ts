import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";
import { type AnimeData, useFetchTopAnime } from "./useQueries";
import { useGetFavorites } from "./useQueries";
import { useGetWatchedEpisodes } from "./useWatchedEpisodes";

export interface RecommendedAnime extends AnimeData {
  recommendationScore?: number;
}

export function useRecommendations() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const { data: topAnime = [] } = useFetchTopAnime();
  const { data: watchedEpisodes = [] } = useGetWatchedEpisodes();
  const { data: favorites = [] } = useGetFavorites();

  return useQuery<RecommendedAnime[]>({
    queryKey: [
      "recommendations",
      identity?.getPrincipal().toString(),
      watchedEpisodes.length,
      favorites.length,
    ],
    queryFn: async () => {
      // Extract watched anime IDs and count episodes per anime
      const watchedCounts = watchedEpisodes.reduce(
        (acc, episodeId) => {
          const animeId = episodeId.split(":")[0] || episodeId;
          acc[animeId] = (acc[animeId] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );

      // Consider anime "fully watched" if watched >= 12 episodes
      const completedAnimeIds = new Set(
        Object.entries(watchedCounts)
          .filter(([_, count]) => count >= 12)
          .map(([animeId]) => animeId),
      );

      // Build genre affinity from favorites
      const favoriteGenres = new Map<string, number>();
      for (const favId of favorites) {
        const anime = topAnime.find((a) => a.mal_id.toString() === favId);
        if (anime) {
          for (const genre of anime.genres) {
            favoriteGenres.set(
              genre.name,
              (favoriteGenres.get(genre.name) || 0) + 1,
            );
          }
        }
      }

      // Hybrid scoring: global rating + user signals
      const recommendations = topAnime
        .filter((anime) => !completedAnimeIds.has(anime.mal_id.toString()))
        .map((anime) => {
          const globalScore = anime.score || 0;

          // User signal: genre affinity
          let genreBonus = 0;
          for (const genre of anime.genres) {
            const affinity = favoriteGenres.get(genre.name) || 0;
            genreBonus += affinity * 0.5; // Each favorite match adds 0.5
          }

          // User signal: recent activity (if watched some episodes but not completed)
          const watchedCount = watchedCounts[anime.mal_id.toString()] || 0;
          const activityBonus = watchedCount > 0 && watchedCount < 12 ? 1 : 0;

          // Hybrid score: 70% global rating + 30% user signals
          const hybridScore =
            globalScore * 0.7 + (genreBonus + activityBonus) * 0.3;

          return {
            ...anime,
            recommendationScore: hybridScore,
          };
        })
        .sort(
          (a, b) => (b.recommendationScore || 0) - (a.recommendationScore || 0),
        );

      return recommendations;
    },
    enabled: !!actor && !isFetching,
    staleTime: 1000 * 60 * 10,
  });
}

// Hook to trigger refetch when user actions occur
export function useRefreshRecommendations() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ["recommendations"] });
  };
}

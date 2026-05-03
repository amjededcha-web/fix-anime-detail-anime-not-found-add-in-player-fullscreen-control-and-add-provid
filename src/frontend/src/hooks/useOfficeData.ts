import { useQuery } from "@tanstack/react-query";
import type { PlaybackPosition } from "../types/backendTypes";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useOfficeData() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const continueWatchingQuery = useQuery<PlaybackPosition[]>({
    queryKey: ["continueWatching"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getContinueWatching();
    },
    enabled: !!actor && !actorFetching && isAuthenticated,
    retry: false,
  });

  const favoritesAndWatchedQuery = useQuery<{
    favorites: string[];
    watched: string[];
  }>({
    queryKey: ["favoritesAndWatched"],
    queryFn: async () => {
      if (!actor) return { favorites: [], watched: [] };
      return actor.getFavoritesAndWatched();
    },
    enabled: !!actor && !actorFetching && isAuthenticated,
    retry: false,
  });

  return {
    continueWatching: continueWatchingQuery.data,
    favorites: favoritesAndWatchedQuery.data?.favorites,
    watched: favoritesAndWatchedQuery.data?.watched,
    isLoadingContinue: continueWatchingQuery.isLoading,
    isLoadingFavorites: favoritesAndWatchedQuery.isLoading,
    isLoadingWatched: favoritesAndWatchedQuery.isLoading,
    errorContinue: continueWatchingQuery.error,
    errorFavorites: favoritesAndWatchedQuery.error,
    errorWatched: favoritesAndWatchedQuery.error,
  };
}

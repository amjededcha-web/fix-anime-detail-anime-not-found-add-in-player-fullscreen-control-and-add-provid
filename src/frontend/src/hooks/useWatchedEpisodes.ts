import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useGetWatchedEpisodes() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<string[]>({
    queryKey: ["watchedEpisodes"],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getWatchedEpisodes();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useMarkEpisodeWatched() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      animeId,
      episodeId,
    }: { animeId: string; episodeId: string; title?: string }) => {
      if (!actor) throw new Error("Actor not available");
      if (!identity)
        throw new Error("Must be authenticated to mark episodes as watched");
      return actor.markEpisodeWatched(animeId, episodeId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchedEpisodes"] });
    },
  });
}

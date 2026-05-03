import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Comment } from "../types/backendTypes";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useGetEpisodeComments(animeId: string, episodeId: string) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Comment[]>({
    queryKey: ["comments", animeId, episodeId],
    queryFn: async () => {
      if (!actor) return [];
      const comments = await actor.getComments(animeId, episodeId);
      // Backend returns newest first, but we'll ensure it on frontend as safety
      return comments.sort((a, b) => Number(b.timestamp) - Number(a.timestamp));
    },
    enabled: !!actor && !isFetching && !!identity,
    retry: false,
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const { identity } = useInternetIdentity();

  return useMutation({
    mutationFn: async ({
      animeId,
      episodeId,
      author,
      content,
    }: {
      animeId: string;
      episodeId: string;
      author: string;
      content: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      if (!identity) throw new Error("Not authenticated");
      return actor.addComment(animeId, episodeId, author, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["comments", variables.animeId, variables.episodeId],
      });
    },
  });
}

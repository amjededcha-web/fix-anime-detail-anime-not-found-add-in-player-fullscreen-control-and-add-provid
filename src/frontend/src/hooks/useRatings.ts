import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { RatingStats } from "../types/backendTypes";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useGetRatingStats() {
  const { actor, isFetching } = useActor();

  return useQuery<RatingStats>({
    queryKey: ["ratingStats"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getRatingStats();
    },
    enabled: !!actor && !isFetching,
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });
}

export function useSubmitRating() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rating: number) => {
      if (!actor) throw new Error("Actor not available");
      if (!identity) throw new Error("يجب تسجيل الدخول لتقييم التطبيق");

      if (rating < 1 || rating > 5) {
        throw new Error("التقييم يجب أن يكون بين 1 و 5 نجوم");
      }

      return actor.submitRating(BigInt(rating));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ratingStats"] });
    },
  });
}

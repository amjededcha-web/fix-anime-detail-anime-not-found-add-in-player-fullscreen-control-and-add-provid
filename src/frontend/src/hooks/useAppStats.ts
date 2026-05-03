import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export interface AppStats {
  totalAppVisits: bigint;
  uniqueUsers: bigint;
}

export function useGetAppStats() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<AppStats>({
    queryKey: ["appStats"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getAppStats();
    },
    enabled: !!actor && !isFetching && !!identity,
    retry: false,
  });
}

export function useNotifyAppVisit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.notifyAppVisit();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appStats"] });
    },
    retry: false,
  });
}

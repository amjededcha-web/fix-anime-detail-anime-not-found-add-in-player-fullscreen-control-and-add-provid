import { useQuery } from "@tanstack/react-query";
import type { DownloadLinks } from "../types/backendTypes";
import { useActor } from "./useActor";

export function useGetDownloadLinks() {
  const { actor, isFetching } = useActor();

  return useQuery<DownloadLinks | null>({
    queryKey: ["downloadLinks"],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getDownloadLinks();
      } catch (err) {
        console.log("Could not fetch download links:", err);
        return null;
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 1000 * 60 * 60,
    retry: false,
  });
}

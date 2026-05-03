import { useQuery } from "@tanstack/react-query";
import type { AdminAnime, AdminEpisode } from "../types/adminTypes";
import { useGetAdminAnimes, useGetAllAdminEpisodes } from "./useAdminQueries";

/** @deprecated Legacy interface — kept for backward compatibility with NewEpisodesList */
export interface HomeEpisodeInfo {
  animeId: string;
  animeTitle: string;
  latestEpisode?: number;
  releaseDate?: bigint;
  translationStatus?: string;
}

export interface LatestEpisodeCard {
  episodeId: string;
  animeId: string;
  animeTitle: string;
  animeImage: string;
  episodeNumber: number;
  episodeTitle: string;
  thumbnail: string;
  createdAt: bigint;
}

export function useHomeLatestEpisodes() {
  const { data: allEpisodes = [], isLoading: episodesLoading } =
    useGetAllAdminEpisodes();
  const { data: allAnimes = [], isLoading: animesLoading } =
    useGetAdminAnimes();

  return useQuery<LatestEpisodeCard[]>({
    queryKey: ["homeLatestEpisodes", allEpisodes.length, allAnimes.length],
    queryFn: async (): Promise<LatestEpisodeCard[]> => {
      if (allEpisodes.length === 0) return [];

      const animeMap = new Map<string, AdminAnime>(
        allAnimes.map((a) => [a.id, a]),
      );

      const sorted = [...allEpisodes].sort(
        (a: AdminEpisode, b: AdminEpisode) =>
          b.createdAt > a.createdAt ? 1 : b.createdAt < a.createdAt ? -1 : 0,
      );

      return sorted.slice(0, 20).map((ep: AdminEpisode): LatestEpisodeCard => {
        const anime = animeMap.get(ep.animeId);
        return {
          episodeId: ep.id,
          animeId: ep.animeId,
          animeTitle: anime?.name ?? "أنمي",
          animeImage: anime?.imageUrl ?? "",
          episodeNumber: Number(ep.episodeNumber),
          episodeTitle: ep.title,
          thumbnail: ep.thumbnail,
          createdAt: ep.createdAt,
        };
      });
    },
    enabled: !episodesLoading && !animesLoading,
    staleTime: 1000 * 60, // 1 minute
    refetchInterval: 1000 * 60, // auto-refresh every 60 seconds
  });
}

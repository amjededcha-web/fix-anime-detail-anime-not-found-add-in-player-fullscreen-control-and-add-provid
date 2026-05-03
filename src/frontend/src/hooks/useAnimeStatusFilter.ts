import { useCallback, useState } from "react";
import { normalizeStatus } from "../components/AnimeStatusBadge";
import type { StatusFilter } from "../components/AnimeStatusFilter";

export function useAnimeStatusFilter() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filterAnime = useCallback(
    <T extends { status?: string }>(animeList: T[]): T[] => {
      if (statusFilter === "all") return animeList;
      return animeList.filter((anime) => {
        const normalized = normalizeStatus(anime.status || "");
        return normalized === statusFilter;
      });
    },
    [statusFilter],
  );

  return {
    statusFilter,
    setStatusFilter,
    filterAnime,
  };
}

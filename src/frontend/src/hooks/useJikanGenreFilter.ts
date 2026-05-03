import { useQuery } from "@tanstack/react-query";
import type { AnimeData } from "./useQueries";

const JIKAN_BASE_URL = "https://api.jikan.moe/v4";

async function jikanFetch(url: string): Promise<Response> {
  const response = await fetch(url);
  if (response.status === 429) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return fetch(url);
  }
  return response;
}

export function useJikanGenreFilter(genreId: number | null) {
  return useQuery<AnimeData[]>({
    queryKey: ["jikanGenreFilter", genreId],
    queryFn: async () => {
      if (!genreId) return [];
      const response = await jikanFetch(
        `${JIKAN_BASE_URL}/anime?genres=${genreId}&order_by=score&sort=desc&limit=24&sfw=true`,
      );
      if (!response.ok) throw new Error("Failed to fetch anime by genre");
      const data = await response.json();
      return data.data || [];
    },
    enabled: !!genreId,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    retry: (failureCount, error) => {
      if (error?.toString().includes("429")) return failureCount < 2;
      return failureCount < 1;
    },
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 4000),
  });
}

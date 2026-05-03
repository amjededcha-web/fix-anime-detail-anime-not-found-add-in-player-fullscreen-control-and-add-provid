import { useQuery } from "@tanstack/react-query";

const JIKAN_BASE_URL = "https://api.jikan.moe/v4";

export interface JikanAnimeResult {
  mal_id: number;
  title: string;
  title_english?: string;
  images: {
    jpg: {
      image_url: string;
      small_image_url?: string;
    };
  };
  type?: string;
  score?: number;
  status?: string;
}

export interface JikanCharacterResult {
  mal_id: number;
  name: string;
  name_kanji?: string;
  images: {
    jpg: {
      image_url: string;
    };
  };
  nicknames?: string[];
  favorites?: number;
  about?: string;
}

// Rate-limit aware fetch with retry on 429
async function jikanFetch(url: string): Promise<Response> {
  const response = await fetch(url);
  if (response.status === 429) {
    // Wait 1.5 seconds and retry once
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return fetch(url);
  }
  return response;
}

export function useJikanAnimeSearch(query: string) {
  return useQuery<JikanAnimeResult[]>({
    queryKey: ["jikanAnimeSearch", query],
    queryFn: async () => {
      if (!query.trim() || query.trim().length < 2) return [];
      const response = await jikanFetch(
        `${JIKAN_BASE_URL}/anime?q=${encodeURIComponent(query.trim())}&limit=5&sfw=true`,
      );
      if (!response.ok) return [];
      const data = await response.json();
      return data.data || [];
    },
    enabled: query.trim().length >= 2,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    retry: (failureCount, error) => {
      if (error?.toString().includes("429")) return failureCount < 2;
      return failureCount < 1;
    },
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 4000),
  });
}

export function useJikanCharacterSearch(query: string) {
  return useQuery<JikanCharacterResult[]>({
    queryKey: ["jikanCharacterSearch", query],
    queryFn: async () => {
      if (!query.trim() || query.trim().length < 2) return [];
      // Small delay to avoid hitting rate limit when both anime and character queries fire simultaneously
      await new Promise((resolve) => setTimeout(resolve, 300));
      const response = await jikanFetch(
        `${JIKAN_BASE_URL}/characters?q=${encodeURIComponent(query.trim())}&limit=4`,
      );
      if (!response.ok) return [];
      const data = await response.json();
      return data.data || [];
    },
    enabled: query.trim().length >= 2,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    retry: (failureCount, error) => {
      if (error?.toString().includes("429")) return failureCount < 2;
      return failureCount < 1;
    },
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 4000),
  });
}

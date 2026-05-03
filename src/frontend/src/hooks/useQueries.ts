import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UserProfile } from "../types/backendTypes";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && !!identity && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      if (!identity) throw new Error("Must be authenticated to save profile");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// Check if caller is admin
export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<boolean>({
    queryKey: ["isCallerAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching && !!identity,
    retry: false,
  });
}

// Favorites Queries
export function useGetFavorites() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<string[]>({
    queryKey: ["favorites"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFavorites();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useAddFavorite() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (animeId: string) => {
      if (!actor) throw new Error("Actor not available");
      if (!identity) throw new Error("Must be authenticated to add favorites");
      return actor.addFavorite(animeId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      queryClient.invalidateQueries({ queryKey: ["homeLatestEpisodes"] });
    },
  });
}

export function useRemoveFavorite() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (animeId: string) => {
      if (!actor) throw new Error("Actor not available");
      if (!identity)
        throw new Error("Must be authenticated to remove favorites");
      return actor.removeFavorite(animeId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      queryClient.invalidateQueries({ queryKey: ["homeLatestEpisodes"] });
    },
  });
}

// Convenience toggle hook used by AnimeDetailPage
export function useToggleFavorite() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      animeId,
      isFavorite,
    }: { animeId: string; isFavorite: boolean }) => {
      if (!actor) throw new Error("Actor not available");
      if (!identity) throw new Error("Must be authenticated");
      if (isFavorite) {
        return actor.removeFavorite(animeId);
      }
      return actor.addFavorite(animeId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });
}

// Anime Data Types
export interface AnimeData {
  mal_id: number;
  title: string;
  title_arabic?: string;
  /** Japanese title (from Jikan API) */
  title_japanese?: string;
  /** English title (from Jikan API) */
  title_english?: string;
  synopsis: string;
  images: {
    jpg: {
      image_url: string;
      large_image_url: string;
    };
  };
  genres: Array<{ mal_id: number; name: string }>;
  episodes: number;
  score: number;
  /** Number of users who scored this anime */
  scored_by?: number;
  year: number;
  /** Airing season (e.g. "spring", "fall") */
  season?: string;
  status: string;
  type: string;
  rating?: string;
  /** Episode duration string (e.g. "24 min per ep") */
  duration?: string;
  /** Number of MAL members tracking this anime */
  members?: number;
  /** Number of MAL users who favorited this anime */
  favorites?: number;
  trailer?: {
    youtube_id?: string;
    url?: string;
  };
  studios?: Array<{ name: string }>;
  aired?: {
    from?: string;
    to?: string;
  };
}

export interface EpisodeData {
  mal_id: number;
  title: string;
  url: string;
  aired?: string;
}

export interface StreamingLink {
  name: string;
  url: string;
}

export interface GenreData {
  mal_id: number;
  name: string;
  count: number;
}

export interface AniListAnimeData {
  id: number;
  title: {
    romaji: string;
    english?: string;
    native?: string;
  };
  description: string;
  coverImage: {
    large: string;
    extraLarge: string;
  };
  genres: string[];
  episodes?: number;
  averageScore?: number;
  seasonYear?: number;
  status: string;
  format: string;
  isAdult?: boolean;
  streamingEpisodes?: Array<{
    title?: string;
    thumbnail?: string;
    url?: string;
  }>;
  externalLinks?: Array<{
    site: string;
    url: string;
  }>;
}

const JIKAN_BASE_URL = "https://api.jikan.moe/v4";

// Helper function to check if anime has sensitive content
export function hasSensitiveContent(anime: AnimeData): boolean {
  const rating = anime.rating?.toLowerCase() || "";
  const genres = anime.genres.map((g) => g.name.toLowerCase());
  return (
    rating.includes("rx") ||
    rating.includes("r+") ||
    genres.includes("ecchi") ||
    genres.includes("hentai")
  );
}

// Helper function to get content warning level
export function getContentWarning(
  anime: AnimeData,
): "none" | "ecchi" | "hentai" {
  const rating = anime.rating?.toLowerCase() || "";
  const genres = anime.genres.map((g) => g.name.toLowerCase());
  if (rating.includes("rx") || genres.includes("hentai")) {
    return "hentai";
  }
  if (rating.includes("r+") || genres.includes("ecchi")) {
    return "ecchi";
  }
  return "none";
}

// Jikan API Queries
export function useFetchTopAnime() {
  return useQuery<AnimeData[]>({
    queryKey: ["topAnime"],
    queryFn: async () => {
      const response = await fetch(`${JIKAN_BASE_URL}/top/anime?limit=24`);
      if (!response.ok) throw new Error("Failed to fetch anime");
      const data = await response.json();
      return data.data;
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useFetchMovies() {
  return useQuery<AnimeData[]>({
    queryKey: ["movies"],
    queryFn: async () => {
      const response = await fetch(
        `${JIKAN_BASE_URL}/anime?type=movie&order_by=score&sort=desc&limit=24`,
      );
      if (!response.ok) throw new Error("Failed to fetch movies");
      const data = await response.json();
      return data.data;
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useFetchNewAnime() {
  return useQuery<AnimeData[]>({
    queryKey: ["newAnime"],
    queryFn: async () => {
      const response = await fetch(`${JIKAN_BASE_URL}/seasons/now?limit=12`);
      if (!response.ok) throw new Error("Failed to fetch new anime");
      const data = await response.json();
      return data.data;
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useFetchRandomAnime() {
  return useQuery<AnimeData>({
    queryKey: ["randomAnime", Date.now()],
    queryFn: async () => {
      const response = await fetch(`${JIKAN_BASE_URL}/random/anime`);
      if (!response.ok) throw new Error("Failed to fetch random anime");
      const data = await response.json();
      return data.data;
    },
    staleTime: 0,
    gcTime: 0,
  });
}

export function useFetchAnimeById(animeId: string | null) {
  return useQuery<AnimeData>({
    queryKey: ["anime", animeId],
    queryFn: async () => {
      if (!animeId) throw new Error("No anime ID provided");
      const response = await fetch(`${JIKAN_BASE_URL}/anime/${animeId}/full`);
      if (!response.ok) throw new Error("Failed to fetch anime details");
      const data = await response.json();
      return data.data;
    },
    enabled: !!animeId,
    staleTime: 1000 * 60 * 10,
  });
}

export function useFetchAnimeEpisodes(animeId: string | null) {
  return useQuery<EpisodeData[]>({
    queryKey: ["episodes", animeId],
    queryFn: async () => {
      if (!animeId) throw new Error("No anime ID provided");
      const firstResponse = await fetch(
        `${JIKAN_BASE_URL}/anime/${animeId}/episodes?page=1`,
      );
      if (!firstResponse.ok) throw new Error("Failed to fetch episodes");
      const firstData = await firstResponse.json();
      const allEpisodes = [...(firstData.data || [])];
      const hasNextPage = firstData.pagination?.has_next_page;
      const lastPage = firstData.pagination?.last_visible_page || 1;
      if (hasNextPage && lastPage > 1) {
        const pagesToFetch = Math.min(lastPage, 5);
        const pagePromises: Promise<EpisodeData[]>[] = [];
        for (let page = 2; page <= pagesToFetch; page++) {
          pagePromises.push(
            fetch(`${JIKAN_BASE_URL}/anime/${animeId}/episodes?page=${page}`)
              .then((res) => (res.ok ? res.json() : null))
              .then((data) => data?.data || []),
          );
        }
        const additionalPages = await Promise.all(pagePromises);
        for (const pageData of additionalPages) {
          allEpisodes.push(...pageData);
        }
      }
      return allEpisodes;
    },
    enabled: !!animeId,
    staleTime: 1000 * 60 * 10,
  });
}

export function useFetchAnimeStreaming(animeId: string | null) {
  return useQuery<StreamingLink[]>({
    queryKey: ["streaming", animeId],
    queryFn: async () => {
      if (!animeId) throw new Error("No anime ID provided");
      const response = await fetch(
        `${JIKAN_BASE_URL}/anime/${animeId}/streaming`,
      );
      if (!response.ok) return [];
      const data = await response.json();
      return data.data || [];
    },
    enabled: !!animeId,
    staleTime: 1000 * 60 * 10,
  });
}

export function useSearchAnime(searchTerm: string) {
  return useQuery<AnimeData[]>({
    queryKey: ["searchAnime", searchTerm],
    queryFn: async () => {
      if (!searchTerm.trim()) return [];
      const response = await fetch(
        `${JIKAN_BASE_URL}/anime?q=${encodeURIComponent(searchTerm)}&limit=24`,
      );
      if (!response.ok) throw new Error("Failed to search anime");
      const data = await response.json();
      return data.data || [];
    },
    enabled: searchTerm.trim().length > 0,
    staleTime: 1000 * 60 * 5,
  });
}

export function useFetchAnimeGenres() {
  return useQuery<GenreData[]>({
    queryKey: ["animeGenres"],
    queryFn: async () => {
      const response = await fetch(`${JIKAN_BASE_URL}/genres/anime`);
      if (!response.ok) throw new Error("Failed to fetch genres");
      const data = await response.json();
      return data.data || [];
    },
    staleTime: 1000 * 60 * 60,
  });
}

export function useFetchAnimeByGenre(genreId: number | null) {
  return useQuery<AnimeData[]>({
    queryKey: ["animeByGenre", genreId],
    queryFn: async () => {
      if (!genreId) return [];
      const response = await fetch(
        `${JIKAN_BASE_URL}/anime?genres=${genreId}&order_by=score&sort=desc&limit=24`,
      );
      if (!response.ok) throw new Error("Failed to fetch anime by genre");
      const data = await response.json();
      return data.data || [];
    },
    enabled: !!genreId,
    staleTime: 1000 * 60 * 10,
  });
}

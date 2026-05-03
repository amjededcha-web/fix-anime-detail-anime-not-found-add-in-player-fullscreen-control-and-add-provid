import type { RecommendedAnime } from "../hooks/useRecommendations";

export interface RecommendationFilters {
  genre?: string;
  year?: number;
  season?: string;
}

export function filterRecommendations(
  recommendations: RecommendedAnime[],
  filters: RecommendationFilters,
): RecommendedAnime[] {
  let filtered = [...recommendations];

  if (filters.genre) {
    filtered = filtered.filter((anime) =>
      anime.genres.some(
        (g) => g.name.toLowerCase() === filters.genre?.toLowerCase(),
      ),
    );
  }

  if (filters.year) {
    filtered = filtered.filter((anime) => anime.year === filters.year);
  }

  // Season filter - note: AnimeData doesn't have season property from Jikan API
  // This filter will be a no-op unless the data structure is extended
  if (filters.season) {
    // Since season is not available in AnimeData, we skip this filter
    // In the future, this could be enhanced by fetching season data separately
  }

  return filtered;
}

export function getAvailableGenres(
  recommendations: RecommendedAnime[],
): string[] {
  const genreSet = new Set<string>();
  for (const anime of recommendations) {
    for (const genre of anime.genres) genreSet.add(genre.name);
  }
  return Array.from(genreSet).sort();
}

export function getAvailableYears(
  recommendations: RecommendedAnime[],
): number[] {
  const yearSet = new Set<number>();
  for (const anime of recommendations) {
    if (anime.year) yearSet.add(anime.year);
  }
  return Array.from(yearSet).sort((a, b) => b - a);
}

export function getAvailableSeasons(
  _recommendations: RecommendedAnime[],
): string[] {
  // Season data is not available in the current AnimeData structure from Jikan API
  // Return empty array for now - season filter will be hidden when no seasons available
  return [];
}

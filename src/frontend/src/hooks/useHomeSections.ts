import { useQuery } from "@tanstack/react-query";
import type { AnimeData } from "./useQueries";

const JIKAN_BASE = "https://api.jikan.moe/v4";

// Retry helper for 429 rate-limit
async function fetchWithRetry(
  url: string,
  retries = 3,
  delay = 1000,
): Promise<Response> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url);
    if (res.status === 429 && attempt < retries) {
      await new Promise((r) => setTimeout(r, delay * 2 ** attempt));
      continue;
    }
    return res;
  }
  throw new Error("Too many requests");
}

async function fetchJikan(url: string): Promise<AnimeData[]> {
  const res = await fetchWithRetry(url);
  if (!res.ok) throw new Error(`Jikan error ${res.status}`);
  const json = await res.json();
  return (json.data || []) as AnimeData[];
}

// ── 2. Latest Releases ────────────────────────────────────────────────────────
export function useLatestReleases() {
  return useQuery<AnimeData[]>({
    queryKey: ["home_latestReleases"],
    queryFn: () => fetchJikan(`${JIKAN_BASE}/seasons/now?limit=24`),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
}

// ── 3. Popular Genres ─────────────────────────────────────────────────────────
export const GENRE_CHIPS: { label: string; id: number }[] = [
  { label: "أكشن", id: 1 },
  { label: "مغامرة", id: 2 },
  { label: "دراما", id: 8 },
  { label: "كوميدي", id: 4 },
  { label: "رومانسي", id: 22 },
  { label: "خيال علمي", id: 24 },
  { label: "رياضة", id: 30 },
  { label: "موسيقى", id: 19 },
  { label: "شونين", id: 27 },
];

export function useAnimeByGenre(genreId: number) {
  return useQuery<AnimeData[]>({
    queryKey: ["home_genre", genreId],
    queryFn: () =>
      fetchJikan(
        `${JIKAN_BASE}/anime?genres=${genreId}&order_by=score&sort=desc&limit=12`,
      ),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
}

// ── 4. Trending Today ─────────────────────────────────────────────────────────
export function useTrendingToday() {
  return useQuery<AnimeData[]>({
    queryKey: ["home_trendingToday"],
    queryFn: () => fetchJikan(`${JIKAN_BASE}/top/anime?filter=airing&limit=12`),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
}

// ── 5. Trending This Year ─────────────────────────────────────────────────────
export function useTrendingThisYear() {
  const year = new Date().getFullYear();
  return useQuery<AnimeData[]>({
    queryKey: ["home_trendingYear", year],
    queryFn: () =>
      fetchJikan(
        `${JIKAN_BASE}/top/anime?filter=bypopularity&start_date=${year}-01-01&limit=12`,
      ),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
}

// ── 6. Most Popular ───────────────────────────────────────────────────────────
export function useMostPopular() {
  return useQuery<AnimeData[]>({
    queryKey: ["home_mostPopular"],
    queryFn: () =>
      fetchJikan(`${JIKAN_BASE}/top/anime?filter=bypopularity&limit=12`),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
}

// ── 7. Top Rated ──────────────────────────────────────────────────────────────
export function useTopRated() {
  return useQuery<AnimeData[]>({
    queryKey: ["home_topRated"],
    queryFn: () => fetchJikan(`${JIKAN_BASE}/top/anime?limit=12`),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
}

// ── 8. Most Favorited ─────────────────────────────────────────────────────────
export function useMostFavorited() {
  return useQuery<AnimeData[]>({
    queryKey: ["home_mostFavorited"],
    queryFn: () =>
      fetchJikan(`${JIKAN_BASE}/top/anime?filter=favorite&limit=12`),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
}

// ── 9. Most Watched Movies ────────────────────────────────────────────────────
export function useMostWatchedMovies() {
  return useQuery<AnimeData[]>({
    queryKey: ["home_mostWatchedMovies"],
    queryFn: () =>
      fetchJikan(
        `${JIKAN_BASE}/top/anime?type=movie&filter=bypopularity&limit=12`,
      ),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
}

// ── 10. Chinese Picks ─────────────────────────────────────────────────────────
const DONGHUA_TITLES = [
  "Fog Hill of Five Elements",
  "The King's Avatar",
  "Soul Land",
  "Battle Through the Heavens",
  "Mo Dao Zu Shi",
  "Heaven Official's Blessing",
  "The Daily Life of the Immortal King",
  "Link Click",
  "Scissor Seven",
  "Martial Universe",
];

async function fetchDonghua(): Promise<AnimeData[]> {
  const results: AnimeData[] = [];
  for (let i = 0; i < DONGHUA_TITLES.length; i++) {
    const title = DONGHUA_TITLES[i];
    try {
      if (i > 0) await new Promise((r) => setTimeout(r, 300));
      const res = await fetchWithRetry(
        `${JIKAN_BASE}/anime?q=${encodeURIComponent(title)}&limit=1`,
      );
      if (!res.ok) continue;
      const json = await res.json();
      if (json.data?.[0]) results.push(json.data[0] as AnimeData);
    } catch {
      // skip individual failures
    }
  }
  return results;
}

export function useChinesePicks() {
  return useQuery<AnimeData[]>({
    queryKey: ["home_chinesePicks"],
    queryFn: fetchDonghua,
    staleTime: 1000 * 60 * 30,
    retry: false,
  });
}

// ── 11. Award Winners ─────────────────────────────────────────────────────────
const AWARD_TITLES = [
  "Jujutsu Kaisen",
  "Demon Slayer: Kimetsu no Yaiba",
  "Attack on Titan",
  "Frieren: Beyond Journey's End",
  "Chainsaw Man",
  "Spy x Family",
  "Mushoku Tensei",
  "Vinland Saga",
  "Bocchi the Rock",
  "My Hero Academia",
];

async function fetchAwardWinners(): Promise<AnimeData[]> {
  const results: AnimeData[] = [];
  for (let i = 0; i < AWARD_TITLES.length; i++) {
    const title = AWARD_TITLES[i];
    try {
      if (i > 0) await new Promise((r) => setTimeout(r, 300));
      const res = await fetchWithRetry(
        `${JIKAN_BASE}/anime?q=${encodeURIComponent(title)}&limit=1`,
      );
      if (!res.ok) continue;
      const json = await res.json();
      if (json.data?.[0]) results.push(json.data[0] as AnimeData);
    } catch {
      // skip individual failures
    }
  }
  return results;
}

export function useAwardWinners() {
  return useQuery<AnimeData[]>({
    queryKey: ["home_awardWinners"],
    queryFn: fetchAwardWinners,
    staleTime: 1000 * 60 * 30,
    retry: false,
  });
}

// ── Watch History ─────────────────────────────────────────────────────────────
export interface WatchHistoryEntry {
  animeId: string;
  animeName: string;
  animeImage: string;
  episodeNumber: number;
  watchedAt: string;
}

export const WATCH_HISTORY_KEY = "zenx_watch_history";
const MAX_HISTORY = 20;

export function saveWatchHistory(entry: WatchHistoryEntry): void {
  try {
    const raw = localStorage.getItem(WATCH_HISTORY_KEY);
    const history: WatchHistoryEntry[] = raw ? JSON.parse(raw) : [];
    // Remove existing entry for same anime+episode
    const filtered = history.filter(
      (h) =>
        !(
          h.animeId === entry.animeId && h.episodeNumber === entry.episodeNumber
        ),
    );
    const updated = [entry, ...filtered].slice(0, MAX_HISTORY);
    localStorage.setItem(WATCH_HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // localStorage may be unavailable
  }
}

export function getWatchHistory(): WatchHistoryEntry[] {
  try {
    const raw = localStorage.getItem(WATCH_HISTORY_KEY);
    return raw ? (JSON.parse(raw) as WatchHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

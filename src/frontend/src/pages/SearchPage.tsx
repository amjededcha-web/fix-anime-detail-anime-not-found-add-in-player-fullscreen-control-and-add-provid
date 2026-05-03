import { Clock, Heart, Search, SlidersHorizontal, Star, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MobileTopBar from "../components/MobileTopBar";
import { useJikanGenreFilter } from "../hooks/useJikanGenreFilter";
import {
  useJikanAnimeSearch,
  useJikanCharacterSearch,
} from "../hooks/useJikanSearch";
import type { AnimeData } from "../hooks/useQueries";
import { useSearchAnime } from "../hooks/useQueries";
import { useSearchDebounce } from "../hooks/useSearchDebounce";

// ─── Types ─────────────────────────────────────────────────────────────────

interface SearchPageProps {
  onNavigateToDetail: (animeId: string) => void;
  onNavigateToCharacterDetail?: (characterId: string) => void;
}

type ActiveTab = "anime" | "characters" | "stories";
type SortOption = "popular" | "newest" | "top_rated";
type CharacterRole = "all" | "hero" | "villain" | "supporting";
type YearFilter = "all" | "old" | "new";
type GenreFilter = 1 | 2 | 8 | 4 | null;

interface AniListCharacter {
  id: number;
  name: { full: string; native?: string };
  image: { large: string };
  favourites: number;
  media: { nodes: Array<{ title: { romaji: string } }> };
}

const GENRE_MAP: Record<number, string> = {
  1: "أكشن",
  2: "مغامرة",
  8: "دراما",
  4: "كوميديا",
};
const GENRE_IDS = [1, 2, 8, 4] as const;

const ANILIST_URL = "https://graphql.anilist.co";
const ANILIST_SEARCH_QUERY = `
  query ($search: String, $page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      characters(search: $search, sort: FAVOURITES_DESC) {
        id
        name { full native }
        image { large }
        favourites
        media(perPage: 3) { nodes { title { romaji } } }
      }
    }
  }
`;

async function fetchAniListCharacters(
  search: string,
  page = 1,
  perPage = 20,
): Promise<AniListCharacter[]> {
  if (!search.trim()) return [];
  const res = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      query: ANILIST_SEARCH_QUERY,
      variables: { search, page, perPage },
    }),
  });
  if (!res.ok) return [];
  const json = await res.json();
  return json?.data?.Page?.characters ?? [];
}

// ─── useSearchHistory Hook ──────────────────────────────────────────────────

const HISTORY_KEY = "zenx_search_history";
const MAX_HISTORY = 10;

function useSearchHistory() {
  const [history, setHistory] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      return stored ? (JSON.parse(stored) as string[]) : [];
    } catch {
      return [];
    }
  });

  const persist = useCallback((items: string[]) => {
    setHistory(items);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, []);

  const addToHistory = useCallback((query: string) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    setHistory((prev) => {
      const filtered = prev.filter(
        (h) => h.toLowerCase() !== trimmed.toLowerCase(),
      );
      const next = [trimmed, ...filtered].slice(0, MAX_HISTORY);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const removeFromHistory = useCallback(
    (query: string) => {
      const next = history.filter((h) => h !== query);
      persist(next);
    },
    [history, persist],
  );

  const clearHistory = useCallback(() => {
    persist([]);
  }, [persist]);

  return { history, addToHistory, removeFromHistory, clearHistory };
}

// ─── Sub-Components ─────────────────────────────────────────────────────────

function SkeletonAnimeCard() {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: "oklch(0.09 0.025 285)",
        border: "1px solid oklch(0.18 0.06 290 / 0.4)",
      }}
    >
      <div className="aspect-[2/3] shimmer" />
      <div className="p-2.5 space-y-2">
        <div className="h-3.5 shimmer rounded w-4/5" />
        <div className="h-3 shimmer rounded w-1/2" />
      </div>
    </div>
  );
}

function SkeletonCharCard() {
  return (
    <div className="flex flex-col items-center gap-2 p-2">
      <div className="w-20 h-20 rounded-full shimmer" />
      <div className="h-3 shimmer rounded w-16" />
      <div className="h-2.5 shimmer rounded w-10" />
    </div>
  );
}

function SkeletonStoryCard() {
  return (
    <div
      className="flex gap-3 rounded-xl p-3"
      style={{
        background: "oklch(0.09 0.025 285)",
        border: "1px solid oklch(0.18 0.06 290 / 0.4)",
      }}
    >
      <div className="w-16 h-20 rounded-lg shimmer flex-shrink-0" />
      <div className="flex-1 space-y-2 py-1">
        <div className="h-3.5 shimmer rounded w-3/4" />
        <div className="h-3 shimmer rounded w-full" />
        <div className="h-3 shimmer rounded w-2/3" />
      </div>
    </div>
  );
}

function PillButton({
  active,
  onClick,
  children,
  dataOcid,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  dataOcid?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-ocid={dataOcid}
      className="px-3.5 py-1.5 rounded-full text-xs font-semibold font-cairo whitespace-nowrap transition-all duration-200"
      style={
        active
          ? {
              background:
                "linear-gradient(135deg, oklch(0.38 0.2 292), oklch(0.52 0.25 298))",
              color: "white",
              boxShadow: "0 2px 8px oklch(0.55 0.26 298 / 0.35)",
            }
          : {
              background: "oklch(0.11 0.04 285)",
              color: "oklch(0.55 0.06 285)",
              border: "1px solid oklch(0.2 0.06 290 / 0.5)",
            }
      }
    >
      {children}
    </button>
  );
}

function ResultCard({
  index,
  children,
}: {
  index: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className="animate-search-card"
      style={{ animationDelay: `${Math.min(index * 60, 400)}ms` }}
    >
      {children}
    </div>
  );
}

// Sort + filter helpers
function sortAnime(list: AnimeData[], sort: SortOption): AnimeData[] {
  const copy = [...list];
  if (sort === "popular")
    return copy.sort((a, b) => (b.members ?? 0) - (a.members ?? 0));
  if (sort === "newest")
    return copy.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  if (sort === "top_rated")
    return copy.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  return copy;
}

function filterAnimeByYear(list: AnimeData[], year: YearFilter): AnimeData[] {
  if (year === "all") return list;
  if (year === "old") return list.filter((a) => (a.year ?? 9999) < 2010);
  return list.filter((a) => (a.year ?? 0) >= 2010);
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function SearchPage({
  onNavigateToDetail,
  onNavigateToCharacterDetail,
}: SearchPageProps) {
  const [inputValue, setInputValue] = useState("");
  const [activeTab, setActiveTab] = useState<ActiveTab>("anime");
  const [sort, setSort] = useState<SortOption>("popular");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [charRole, setCharRole] = useState<CharacterRole>("all");
  const [yearFilter, setYearFilter] = useState<YearFilter>("all");
  const [genreId, setGenreId] = useState<GenreFilter>(null);
  const [showSuggest, setShowSuggest] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [anilistChars, setAnilistChars] = useState<AniListCharacter[]>([]);
  const [anilistLoading, setAnilistLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { history, addToHistory, removeFromHistory, clearHistory } =
    useSearchHistory();

  const suggestQuery = useSearchDebounce(inputValue, 250);
  const searchQuery = useSearchDebounce(inputValue, 500);

  const { data: searchAnimeResults = [], isLoading: searchAnimeLoading } =
    useSearchAnime(searchQuery);

  const { data: jikanAnimeSuggest = [] } = useJikanAnimeSearch(suggestQuery);
  const { data: jikanCharSuggest = [] } = useJikanCharacterSearch(suggestQuery);

  const { data: genreAnime = [], isLoading: genreLoading } =
    useJikanGenreFilter(activeTab === "anime" && genreId ? genreId : null);

  useEffect(() => {
    if (activeTab !== "characters" || !searchQuery.trim()) {
      setAnilistChars([]);
      return;
    }
    setAnilistLoading(true);
    fetchAniListCharacters(searchQuery, 1, 30)
      .then(setAnilistChars)
      .finally(() => setAnilistLoading(false));
  }, [searchQuery, activeTab]);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowSuggest(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleClear = useCallback(() => {
    setInputValue("");
    setShowSuggest(false);
    inputRef.current?.focus();
  }, []);

  const handleSearchSubmit = useCallback(
    (query: string) => {
      if (query.trim().length >= 2) {
        addToHistory(query.trim());
      }
      setShowSuggest(false);
    },
    [addToHistory],
  );

  const handleHistoryItemClick = useCallback((term: string) => {
    setInputValue(term);
    setShowSuggest(false);
    inputRef.current?.focus();
  }, []);

  // ── Processed results ───────────────────────────────────────────────────

  const animeResults = useMemo(() => {
    const base: AnimeData[] = genreId ? genreAnime : searchAnimeResults;
    const yearFiltered = filterAnimeByYear(base, yearFilter);
    return sortAnime(yearFiltered, sort);
  }, [genreId, genreAnime, searchAnimeResults, yearFilter, sort]);

  const characterResults = useMemo(() => {
    if (charRole !== "all") return anilistChars.slice(0, 15);
    return anilistChars;
  }, [anilistChars, charRole]);

  const storyResults = useMemo(() => {
    const base = searchAnimeResults.filter((a) => !!a.synopsis);
    return sortAnime(base, sort);
  }, [searchAnimeResults, sort]);

  const isLoading =
    (activeTab === "anime" && (searchAnimeLoading || genreLoading)) ||
    (activeTab === "characters" && anilistLoading) ||
    (activeTab === "stories" && searchAnimeLoading);

  const activeCount =
    activeTab === "anime"
      ? animeResults.length
      : activeTab === "characters"
        ? characterResults.length
        : storyResults.length;

  const hasQuery = searchQuery.trim().length >= 2;

  const suggestItems = useMemo(() => {
    const anime = jikanAnimeSuggest.slice(0, 4).map((a) => ({
      id: a.mal_id,
      title: a.title,
      img: a.images.jpg.image_url,
      type: "anime" as const,
    }));
    const chars = jikanCharSuggest.slice(0, 3).map((c) => ({
      id: c.mal_id,
      title: c.name,
      img: c.images.jpg.image_url,
      type: "character" as const,
    }));
    return [...anime, ...chars];
  }, [jikanAnimeSuggest, jikanCharSuggest]);

  const showDropdown =
    showSuggest && suggestQuery.trim().length >= 2 && suggestItems.length > 0;

  return (
    <div
      className="min-h-screen"
      style={{ background: "oklch(0.05 0.01 285)" }}
      dir="rtl"
    >
      {/* ── Header ──────────────────────────────────── */}
      <MobileTopBar
        title="البحث"
        showBack
        onBack={() => window.history.back()}
      />

      <div className="px-4 pt-4 pb-6 space-y-3.5">
        {/* ── Search Bar ──────────────────────────────────── */}
        <div ref={containerRef} className="relative">
          <div
            className="relative flex items-center rounded-2xl transition-all duration-300"
            style={{
              background: isFocused
                ? "oklch(0.12 0.05 290)"
                : "oklch(0.1 0.035 285)",
              border: isFocused
                ? "1px solid oklch(0.5 0.22 295 / 0.7)"
                : "1px solid oklch(0.22 0.07 290 / 0.6)",
              boxShadow: isFocused
                ? "0 0 0 3px oklch(0.45 0.22 295 / 0.15), 0 0 20px oklch(0.55 0.26 298 / 0.12)"
                : "none",
            }}
          >
            {/* Search icon on the RIGHT side (RTL) */}
            <Search
              className="absolute right-3.5 top-1/2 -translate-y-1/2 h-5 w-5 pointer-events-none transition-colors duration-200"
              style={{
                color: isFocused
                  ? "oklch(0.65 0.22 295)"
                  : "oklch(0.45 0.1 285)",
              }}
            />

            <input
              ref={inputRef}
              type="text"
              dir="rtl"
              data-ocid="search.search_input"
              placeholder="ابحث عن أنمي أو شخصية..."
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setShowSuggest(true);
              }}
              onFocus={() => {
                setIsFocused(true);
                if (inputValue.trim().length >= 2) setShowSuggest(true);
              }}
              onBlur={() => setIsFocused(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearchSubmit(inputValue);
                }
              }}
              autoComplete="off"
              className="w-full bg-transparent text-sm font-cairo text-white placeholder:font-cairo py-4 pr-11 pl-11 focus:outline-none"
              style={{
                color: "oklch(0.92 0.02 285)",
              }}
            />

            {/* Clear X on LEFT side */}
            {inputValue && (
              <button
                type="button"
                onClick={handleClear}
                data-ocid="search.clear_button"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 transition-all duration-200 hover:scale-110 rounded-full p-0.5"
                style={{ color: "oklch(0.5 0.08 285)" }}
                aria-label="مسح البحث"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* ── Auto-suggest Dropdown ──────────────────────── */}
          {showDropdown && (
            <div
              className="absolute top-full mt-2 right-0 left-0 z-50 rounded-2xl overflow-hidden max-h-72 overflow-y-auto animate-fade-in"
              style={{
                background: "oklch(0.1 0.04 285)",
                border: "1px solid oklch(0.3 0.12 292 / 0.5)",
                boxShadow:
                  "0 8px 32px oklch(0 0 0 / 0.5), 0 0 20px oklch(0.45 0.22 295 / 0.15)",
              }}
            >
              {suggestItems.map((item, idx) => (
                <button
                  type="button"
                  key={`${item.type}-${item.id}`}
                  onClick={() => {
                    addToHistory(item.title);
                    setShowSuggest(false);
                    setInputValue(item.title);
                    if (item.type === "anime") {
                      onNavigateToDetail(String(item.id));
                    } else if (onNavigateToCharacterDetail) {
                      onNavigateToCharacterDetail(String(item.id));
                    }
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 transition-all duration-150 text-right"
                  style={{
                    borderBottom:
                      idx < suggestItems.length - 1
                        ? "1px solid oklch(0.18 0.06 290 / 0.4)"
                        : "none",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background =
                      "oklch(0.14 0.06 290 / 0.7)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background =
                      "transparent";
                  }}
                >
                  <div
                    className={`overflow-hidden flex-shrink-0 ${
                      item.type === "character"
                        ? "w-9 h-9 rounded-full"
                        : "w-9 h-12 rounded-lg"
                    }`}
                    style={{
                      border: "1px solid oklch(0.28 0.1 292 / 0.5)",
                    }}
                  >
                    <img
                      src={item.img}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-cairo truncate"
                      style={{ color: "oklch(0.9 0.02 285)" }}
                    >
                      {item.title}
                    </p>
                    <span
                      className="text-[10px] font-cairo px-1.5 py-0.5 rounded-full"
                      style={{
                        background:
                          item.type === "anime"
                            ? "oklch(0.25 0.12 290 / 0.5)"
                            : "oklch(0.25 0.1 320 / 0.5)",
                        color:
                          item.type === "anime"
                            ? "oklch(0.72 0.18 298)"
                            : "oklch(0.72 0.15 325)",
                      }}
                    >
                      {item.type === "anime" ? "أنمي" : "شخصية"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Sort Pills + Filter Toggle ──────────────────────── */}
        <div className="flex gap-2 overflow-x-auto hide-scrollbar">
          <PillButton
            active={sort === "popular"}
            onClick={() => setSort("popular")}
            dataOcid="search.sort_popular_button"
          >
            🔥 الأشهر
          </PillButton>
          <PillButton
            active={sort === "newest"}
            onClick={() => setSort("newest")}
            dataOcid="search.sort_newest_button"
          >
            🆕 الأحدث
          </PillButton>
          <PillButton
            active={sort === "top_rated"}
            onClick={() => setSort("top_rated")}
            dataOcid="search.sort_top_rated_button"
          >
            ⭐ الأعلى تقييماً
          </PillButton>

          <button
            type="button"
            onClick={() => setFiltersOpen((p) => !p)}
            data-ocid="search.filter_toggle_button"
            className="mr-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold font-cairo whitespace-nowrap transition-all duration-200"
            style={
              filtersOpen
                ? {
                    background:
                      "linear-gradient(135deg, oklch(0.38 0.2 292), oklch(0.52 0.25 298))",
                    color: "white",
                    boxShadow: "0 2px 8px oklch(0.55 0.26 298 / 0.35)",
                  }
                : {
                    background: "oklch(0.11 0.04 285)",
                    color: "oklch(0.55 0.06 285)",
                    border: "1px solid oklch(0.2 0.06 290 / 0.5)",
                  }
            }
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            فلترة
          </button>
        </div>

        {/* ── Advanced Filters Panel ────────────────────────── */}
        {filtersOpen && (
          <div
            className="rounded-2xl p-4 space-y-4 animate-fade-in"
            style={{
              background: "oklch(0.09 0.035 285)",
              border: "1px solid oklch(0.22 0.08 292 / 0.5)",
            }}
          >
            {/* Year filter */}
            {(activeTab === "anime" || activeTab === "stories") && (
              <div>
                <p
                  className="text-xs font-cairo mb-2.5 font-semibold"
                  style={{ color: "oklch(0.55 0.12 295)" }}
                >
                  السنة
                </p>
                <div className="flex gap-2 flex-wrap">
                  {(["all", "new", "old"] as YearFilter[]).map((y) => (
                    <PillButton
                      key={y}
                      active={yearFilter === y}
                      onClick={() => setYearFilter(y)}
                    >
                      {y === "all"
                        ? "الكل"
                        : y === "new"
                          ? "حديث (2010+)"
                          : "قديم (قبل 2010)"}
                    </PillButton>
                  ))}
                </div>
              </div>
            )}

            {/* Character role filter */}
            {activeTab === "characters" && (
              <div>
                <p
                  className="text-xs font-cairo mb-2.5 font-semibold"
                  style={{ color: "oklch(0.55 0.12 295)" }}
                >
                  النوع
                </p>
                <div className="flex gap-2 flex-wrap">
                  {(
                    [
                      ["all", "الكل"],
                      ["hero", "بطل"],
                      ["villain", "شرير"],
                      ["supporting", "ثانوي"],
                    ] as [CharacterRole, string][]
                  ).map(([r, label]) => (
                    <PillButton
                      key={r}
                      active={charRole === r}
                      onClick={() => setCharRole(r)}
                    >
                      {label}
                    </PillButton>
                  ))}
                </div>
              </div>
            )}

            {/* Genre filter */}
            {(activeTab === "anime" || activeTab === "stories") && (
              <div>
                <p
                  className="text-xs font-cairo mb-2.5 font-semibold"
                  style={{ color: "oklch(0.55 0.12 295)" }}
                >
                  التصنيف
                </p>
                <div className="flex gap-2 flex-wrap">
                  <PillButton
                    active={genreId === null}
                    onClick={() => setGenreId(null)}
                  >
                    الكل
                  </PillButton>
                  {GENRE_IDS.map((gid) => (
                    <PillButton
                      key={gid}
                      active={genreId === gid}
                      onClick={() => setGenreId(genreId === gid ? null : gid)}
                    >
                      {GENRE_MAP[gid]}
                    </PillButton>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Tabs ────────────────────────────────────────── */}
        <div
          className="flex rounded-2xl p-1 gap-1"
          style={{
            background: "oklch(0.09 0.03 285)",
            border: "1px solid oklch(0.18 0.06 290 / 0.5)",
          }}
        >
          {(
            [
              ["anime", "📺 أنميات", "search.anime_tab"],
              ["characters", "🧑 شخصيات", "search.characters_tab"],
              ["stories", "📖 قصص", "search.stories_tab"],
            ] as [ActiveTab, string, string][]
          ).map(([tab, label, ocid]) => {
            const count =
              tab === "anime"
                ? animeResults.length
                : tab === "characters"
                  ? characterResults.length
                  : storyResults.length;
            return (
              <button
                type="button"
                key={tab}
                data-ocid={ocid}
                onClick={() => setActiveTab(tab)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold font-cairo rounded-xl transition-all duration-200"
                style={
                  activeTab === tab
                    ? {
                        background:
                          "linear-gradient(135deg, oklch(0.35 0.18 292), oklch(0.5 0.24 298))",
                        color: "white",
                        boxShadow: "0 2px 8px oklch(0.45 0.22 295 / 0.3)",
                      }
                    : {
                        color: "oklch(0.5 0.06 285)",
                      }
                }
              >
                {label}
                {count > 0 && (
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                    style={
                      activeTab === tab
                        ? {
                            background: "oklch(0.55 0.25 298 / 0.4)",
                            color: "oklch(0.92 0.1 300)",
                          }
                        : {
                            background: "oklch(0.15 0.05 285)",
                            color: "oklch(0.5 0.06 285)",
                          }
                    }
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Results Area ───────────────────────────────── */}
        <div data-ocid="search.results_list">
          {/* Loading skeletons */}
          {isLoading && (
            <div data-ocid="search.loading_state">
              {activeTab === "characters" ? (
                <div className="grid grid-cols-3 gap-3">
                  {Array.from({ length: 9 }).map((_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
                    <SkeletonCharCard key={i} />
                  ))}
                </div>
              ) : activeTab === "stories" ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
                    <SkeletonStoryCard key={i} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
                    <SkeletonAnimeCard key={i} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Empty state — has query but no results */}
          {!isLoading && hasQuery && activeCount === 0 && (
            <div
              data-ocid="search.empty_state"
              className="flex flex-col items-center py-20 gap-4 text-center"
            >
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{
                  background: "oklch(0.1 0.04 285)",
                  border: "1px solid oklch(0.22 0.08 292 / 0.4)",
                  boxShadow: "0 0 20px oklch(0.45 0.22 295 / 0.1)",
                }}
              >
                <Search
                  className="h-9 w-9"
                  style={{ color: "oklch(0.4 0.12 290)" }}
                />
              </div>
              <div>
                <p
                  className="text-base font-bold font-cairo mb-1.5"
                  style={{ color: "oklch(0.85 0.02 285)" }}
                >
                  ما لقينا شي، جرب كلمة ثانية
                </p>
                <p
                  className="text-sm font-cairo"
                  style={{ color: "oklch(0.48 0.06 285)" }}
                >
                  جرب: ناروتو، لوفي، دراغون بول...
                </p>
              </div>
            </div>
          )}

          {/* ── Initial state — no query ─────────────────── */}
          {!isLoading && !hasQuery && (
            <div className="animate-fade-in">
              {history.length > 0 ? (
                <div className="space-y-2">
                  {/* Section header */}
                  <div className="flex items-center justify-between mb-3">
                    <button
                      type="button"
                      onClick={clearHistory}
                      data-ocid="search.history_clear_all_button"
                      className="text-xs font-cairo transition-colors duration-200 px-2 py-1 rounded-lg"
                      style={{ color: "oklch(0.62 0.2 298)" }}
                      onMouseEnter={(e) => {
                        (
                          e.currentTarget as HTMLButtonElement
                        ).style.background = "oklch(0.15 0.08 292 / 0.5)";
                      }}
                      onMouseLeave={(e) => {
                        (
                          e.currentTarget as HTMLButtonElement
                        ).style.background = "transparent";
                      }}
                    >
                      مسح الكل
                    </button>
                    <p
                      className="text-sm font-bold font-cairo"
                      style={{ color: "oklch(0.85 0.02 285)" }}
                    >
                      عمليات البحث الأخيرة
                    </p>
                  </div>

                  {/* History items */}
                  <div className="space-y-2">
                    {history.map((term, idx) => (
                      <div
                        key={term}
                        data-ocid={
                          idx < 3 ? `search.history_item.${idx + 1}` : undefined
                        }
                        className="flex items-center gap-3 rounded-xl px-4 py-3.5 animate-search-card"
                        style={{
                          animationDelay: `${Math.min(idx * 40, 300)}ms`,
                          background: "oklch(0.09 0.03 285)",
                          border: "1px solid oklch(0.2 0.07 290 / 0.5)",
                        }}
                      >
                        {/* Delete button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromHistory(term);
                          }}
                          data-ocid={
                            idx < 3
                              ? `search.history_delete_button.${idx + 1}`
                              : undefined
                          }
                          className="flex-shrink-0 transition-all duration-200 p-1 rounded-full hover:scale-110"
                          style={{ color: "oklch(0.42 0.06 285)" }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.color =
                              "oklch(0.65 0.22 25)";
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.background = "oklch(0.18 0.08 25 / 0.3)";
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.color =
                              "oklch(0.42 0.06 285)";
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.background = "transparent";
                          }}
                          aria-label={`حذف ${term}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>

                        {/* Term text */}
                        <button
                          type="button"
                          onClick={() => handleHistoryItemClick(term)}
                          className="flex-1 text-sm font-cairo text-right truncate transition-colors duration-200"
                          style={{ color: "oklch(0.78 0.04 285)" }}
                        >
                          {term}
                        </button>

                        {/* Clock icon */}
                        <Clock
                          className="flex-shrink-0 h-4 w-4"
                          style={{ color: "oklch(0.5 0.18 295)" }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Empty history placeholder */
                <div className="flex flex-col items-center py-20 gap-5 text-center">
                  <div
                    className="w-24 h-24 rounded-full flex items-center justify-center"
                    style={{
                      background:
                        "radial-gradient(circle, oklch(0.15 0.08 290) 0%, oklch(0.08 0.03 285) 100%)",
                      border: "1px solid oklch(0.28 0.1 292 / 0.4)",
                      boxShadow: "0 0 30px oklch(0.45 0.22 295 / 0.15)",
                    }}
                  >
                    <Search
                      className="h-10 w-10"
                      style={{ color: "oklch(0.55 0.2 296)" }}
                    />
                  </div>
                  <div>
                    <p
                      className="text-base font-bold font-cairo mb-1.5"
                      style={{ color: "oklch(0.85 0.02 285)" }}
                    >
                      ابحث عن أنمي أو شخصية
                    </p>
                    <p
                      className="text-sm font-cairo"
                      style={{ color: "oklch(0.45 0.06 285)" }}
                    >
                      جرب: ناروتو، لوفي، دراغون بول...
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ─── Anime Tab ──────────────────────────────────── */}
          {!isLoading &&
            hasQuery &&
            activeTab === "anime" &&
            animeResults.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {animeResults.map((anime, idx) => (
                  <ResultCard key={anime.mal_id} index={idx}>
                    <button
                      type="button"
                      {...(idx < 3
                        ? { "data-ocid": `search.item.${idx + 1}` }
                        : {})}
                      onClick={() => onNavigateToDetail(String(anime.mal_id))}
                      className="w-full text-right group block"
                    >
                      <div
                        className="rounded-xl overflow-hidden transition-all duration-250 hover:-translate-y-1"
                        style={{
                          background: "oklch(0.09 0.025 285)",
                          border: "1px solid oklch(0.18 0.06 290 / 0.5)",
                        }}
                        onMouseEnter={(e) => {
                          (
                            e.currentTarget as HTMLDivElement
                          ).style.borderColor = "oklch(0.45 0.22 295 / 0.6)";
                          (e.currentTarget as HTMLDivElement).style.boxShadow =
                            "0 4px 16px oklch(0.45 0.22 295 / 0.2)";
                        }}
                        onMouseLeave={(e) => {
                          (
                            e.currentTarget as HTMLDivElement
                          ).style.borderColor = "oklch(0.18 0.06 290 / 0.5)";
                          (e.currentTarget as HTMLDivElement).style.boxShadow =
                            "none";
                        }}
                      >
                        <div
                          className="aspect-[2/3] overflow-hidden relative"
                          style={{ background: "oklch(0.12 0.04 285)" }}
                        >
                          <img
                            src={
                              anime.images.jpg.large_image_url ||
                              anime.images.jpg.image_url
                            }
                            alt={anime.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
                            loading="lazy"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display =
                                "none";
                            }}
                          />
                          {/* Gradient overlay at bottom */}
                          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />

                          {anime.score ? (
                            <div
                              className="absolute top-2 right-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full"
                              style={{
                                background: "oklch(0.05 0.01 285 / 0.85)",
                                backdropFilter: "blur(4px)",
                                border: "1px solid oklch(0.6 0.2 85 / 0.3)",
                              }}
                            >
                              <Star
                                className="h-2.5 w-2.5 fill-yellow-400"
                                style={{ color: "oklch(0.82 0.2 85)" }}
                              />
                              <span
                                className="text-[10px] font-bold"
                                style={{ color: "oklch(0.92 0.12 85)" }}
                              >
                                {anime.score}
                              </span>
                            </div>
                          ) : null}
                        </div>
                        <div className="p-2.5">
                          <p
                            className="text-xs font-semibold font-cairo line-clamp-2 leading-snug"
                            style={{ color: "oklch(0.9 0.02 285)" }}
                          >
                            {anime.title}
                          </p>
                          {anime.year && (
                            <p
                              className="text-[10px] mt-0.5 font-cairo"
                              style={{ color: "oklch(0.48 0.06 285)" }}
                            >
                              {anime.year}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  </ResultCard>
                ))}
              </div>
            )}

          {/* ─── Characters Tab ────────────────────────────── */}
          {!isLoading &&
            hasQuery &&
            activeTab === "characters" &&
            characterResults.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {characterResults.map((char, idx) => (
                  <ResultCard key={char.id} index={idx}>
                    <button
                      type="button"
                      {...(idx < 3
                        ? { "data-ocid": `search.item.${idx + 1}` }
                        : {})}
                      onClick={() =>
                        onNavigateToCharacterDetail?.(String(char.id))
                      }
                      className="w-full flex flex-col items-center gap-1.5 p-2.5 rounded-2xl transition-all duration-200 hover:scale-[1.03]"
                      style={{ background: "transparent" }}
                      onMouseEnter={(e) => {
                        (
                          e.currentTarget as HTMLButtonElement
                        ).style.background = "oklch(0.1 0.04 285)";
                      }}
                      onMouseLeave={(e) => {
                        (
                          e.currentTarget as HTMLButtonElement
                        ).style.background = "transparent";
                      }}
                    >
                      <div
                        className="w-20 h-20 rounded-full overflow-hidden transition-all duration-200"
                        style={{
                          border: "2px solid oklch(0.28 0.1 292 / 0.5)",
                          background: "oklch(0.12 0.04 285)",
                        }}
                        onMouseEnter={(e) => {
                          (
                            e.currentTarget as HTMLDivElement
                          ).style.borderColor = "oklch(0.55 0.22 295 / 0.8)";
                          (e.currentTarget as HTMLDivElement).style.boxShadow =
                            "0 0 10px oklch(0.55 0.22 295 / 0.3)";
                        }}
                        onMouseLeave={(e) => {
                          (
                            e.currentTarget as HTMLDivElement
                          ).style.borderColor = "oklch(0.28 0.1 292 / 0.5)";
                          (e.currentTarget as HTMLDivElement).style.boxShadow =
                            "none";
                        }}
                      >
                        <img
                          src={char.image.large}
                          alt={char.name.full}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      </div>
                      <p
                        className="text-xs font-semibold font-cairo text-center line-clamp-2 leading-snug"
                        style={{ color: "oklch(0.88 0.02 285)" }}
                      >
                        {char.name.full}
                      </p>
                      {char.name.native && (
                        <p
                          className="text-[10px] text-center truncate w-full"
                          style={{ color: "oklch(0.45 0.06 285)" }}
                        >
                          {char.name.native}
                        </p>
                      )}
                      <div className="flex items-center gap-1">
                        <Heart
                          className="h-3 w-3 fill-red-400"
                          style={{ color: "oklch(0.62 0.22 25)" }}
                        />
                        <span
                          className="text-[10px] font-cairo"
                          style={{ color: "oklch(0.55 0.06 285)" }}
                        >
                          {char.favourites >= 1000
                            ? `${(char.favourites / 1000).toFixed(1)}k`
                            : char.favourites}
                        </span>
                      </div>
                    </button>
                  </ResultCard>
                ))}
              </div>
            )}

          {/* ─── Stories Tab ───────────────────────────────── */}
          {!isLoading &&
            hasQuery &&
            activeTab === "stories" &&
            storyResults.length > 0 && (
              <div className="space-y-2.5">
                {storyResults.map((anime, idx) => (
                  <ResultCard key={anime.mal_id} index={idx}>
                    <button
                      type="button"
                      {...(idx < 3
                        ? { "data-ocid": `search.item.${idx + 1}` }
                        : {})}
                      onClick={() => onNavigateToDetail(String(anime.mal_id))}
                      className="w-full text-right group"
                    >
                      <div
                        className="flex gap-3 rounded-2xl p-3.5 transition-all duration-200 hover:-translate-y-0.5"
                        style={{
                          background: "oklch(0.09 0.025 285)",
                          border: "1px solid oklch(0.18 0.06 290 / 0.5)",
                        }}
                        onMouseEnter={(e) => {
                          (
                            e.currentTarget as HTMLDivElement
                          ).style.borderColor = "oklch(0.45 0.22 295 / 0.5)";
                          (e.currentTarget as HTMLDivElement).style.boxShadow =
                            "0 4px 16px oklch(0.45 0.22 295 / 0.15)";
                        }}
                        onMouseLeave={(e) => {
                          (
                            e.currentTarget as HTMLDivElement
                          ).style.borderColor = "oklch(0.18 0.06 290 / 0.5)";
                          (e.currentTarget as HTMLDivElement).style.boxShadow =
                            "none";
                        }}
                      >
                        <div
                          className="w-16 h-20 rounded-xl overflow-hidden flex-shrink-0"
                          style={{
                            background: "oklch(0.12 0.04 285)",
                            border: "1px solid oklch(0.22 0.08 290 / 0.4)",
                          }}
                        >
                          <img
                            src={anime.images.jpg.image_url}
                            alt={anime.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex-1 min-w-0 py-0.5">
                          <p
                            className="text-sm font-bold font-cairo line-clamp-1 mb-1.5"
                            style={{ color: "oklch(0.9 0.02 285)" }}
                          >
                            {anime.title}
                          </p>
                          <p
                            className="text-xs font-cairo line-clamp-3 leading-relaxed"
                            style={{ color: "oklch(0.55 0.04 285)" }}
                          >
                            {anime.synopsis || "لا يوجد وصف متاح"}
                          </p>
                        </div>
                      </div>
                    </button>
                  </ResultCard>
                ))}
              </div>
            )}
        </div>
      </div>

      {/* Stagger animation keyframes */}
      <style>{`
        @keyframes searchCardIn {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
        .animate-search-card {
          animation: searchCardIn 0.35s ease-out both;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .animate-fade-in {
          animation: fadeIn 0.25s ease-out both;
        }
      `}</style>
    </div>
  );
}

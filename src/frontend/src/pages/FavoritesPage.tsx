import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart3,
  BookOpen,
  Check,
  Grid3X3,
  Heart,
  List,
  LogIn,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import AnimeCard from "../components/AnimeCard";
import AnimeListItem from "../components/AnimeListItem";
import { useAuthActions } from "../hooks/useAuthActions";
import { useFetchAnimeById, useGetFavorites } from "../hooks/useQueries";
import type { AnimeData } from "../hooks/useQueries";

interface FavoritesPageProps {
  onNavigateToDetail: (animeId: string) => void;
}

type SortOption = "recent" | "oldest" | "name-asc" | "name-desc" | "rating";
type ViewMode = "grid" | "list";
type WatchStatus = "watching" | "completed" | "dropped" | null;

const WATCH_STATUS_LABELS: Record<NonNullable<WatchStatus>, string> = {
  watching: "يشاهد",
  completed: "مكتمل",
  dropped: "توقف",
};

const WATCH_STATUS_COLORS: Record<NonNullable<WatchStatus>, string> = {
  watching: "oklch(0.55 0.22 180 / 0.2)",
  completed: "oklch(0.5 0.22 140 / 0.2)",
  dropped: "oklch(0.55 0.22 25 / 0.2)",
};

const WATCH_STATUS_TEXT_COLORS: Record<NonNullable<WatchStatus>, string> = {
  watching: "oklch(0.72 0.2 180)",
  completed: "oklch(0.72 0.18 140)",
  dropped: "oklch(0.72 0.2 25)",
};

const SORT_PREFS_KEY = "zenx_fav_sort_prefs";

export default function FavoritesPage({
  onNavigateToDetail,
}: FavoritesPageProps) {
  const { isAuthenticated, handleLogin } = useAuthActions();
  const { data: favorites = [], isLoading } = useGetFavorites();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>(() => {
    try {
      return (localStorage.getItem(SORT_PREFS_KEY) as SortOption) || "recent";
    } catch {
      return "recent";
    }
  });
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [animeData, setAnimeData] = useState<Record<string, AnimeData>>({});
  const [watchStatuses, setWatchStatuses] = useState<
    Record<string, WatchStatus>
  >(() => {
    try {
      const stored = localStorage.getItem("zenx_watch_statuses");
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const handleSortChange = (val: SortOption) => {
    setSortBy(val);
    try {
      localStorage.setItem(SORT_PREFS_KEY, val);
    } catch {
      /* ignore */
    }
  };

  const handleWatchStatusChange = (animeId: string, status: WatchStatus) => {
    const updated = { ...watchStatuses, [animeId]: status };
    setWatchStatuses(updated);
    try {
      localStorage.setItem("zenx_watch_statuses", JSON.stringify(updated));
    } catch {
      /* ignore */
    }
  };

  // Stats — computed unconditionally (hooks rules)
  const statsGenres = useMemo(() => {
    const genreCount: Record<string, number> = {};
    for (const d of Object.values(animeData)) {
      for (const g of d.genres ?? []) {
        genreCount[g.name] = (genreCount[g.name] ?? 0) + 1;
      }
    }
    return Object.entries(genreCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [animeData]);

  const estimatedHours = Math.round(favorites.length * 4.5);

  const filteredAndSorted = useMemo(() => {
    let filtered = [...favorites];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((id) =>
        animeData[id]?.title.toLowerCase().includes(q),
      );
    }
    switch (sortBy) {
      case "oldest":
        return filtered.reverse();
      case "name-asc":
        return filtered.sort((a, b) =>
          (animeData[a]?.title ?? "").localeCompare(animeData[b]?.title ?? ""),
        );
      case "name-desc":
        return filtered.sort((a, b) =>
          (animeData[b]?.title ?? "").localeCompare(animeData[a]?.title ?? ""),
        );
      case "rating":
        return filtered.sort(
          (a, b) => (animeData[b]?.score ?? 0) - (animeData[a]?.score ?? 0),
        );
      default:
        return filtered;
    }
  }, [favorites, searchQuery, sortBy, animeData]);

  if (!isAuthenticated) {
    return (
      <div className="container py-16" dir="rtl">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Heart className="h-12 w-12 text-primary" />
          </div>
          <div className="space-y-3">
            <h2 className="text-3xl font-bold font-cairo">المفضلة الخاصة بك</h2>
            <p className="text-muted-foreground text-lg font-cairo">
              يجب تسجيل الدخول لعرض قائمة المفضلة
            </p>
          </div>
          <Button
            onClick={handleLogin}
            size="lg"
            className="gap-2 hover:scale-105 transition-transform font-cairo"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.40 0.20 293), oklch(0.55 0.26 298))",
              color: "white",
            }}
          >
            <LogIn className="h-5 w-5" />
            <span>تسجيل الدخول</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-6 space-y-6" dir="rtl">
      {/* Header */}
      <section className="space-y-3">
        <div className="flex items-center gap-3">
          <h1
            className="text-4xl font-bold font-cairo"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.72 0.22 298), oklch(0.88 0.12 300))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            مكتبتي
          </h1>
          {favorites.length > 0 && (
            <span
              className="text-sm font-bold px-3 py-1 rounded-full font-cairo"
              style={{
                background: "oklch(0.45 0.22 295 / 0.2)",
                color: "oklch(0.78 0.22 298)",
                border: "1px solid oklch(0.45 0.22 295 / 0.3)",
              }}
            >
              {favorites.length}
            </span>
          )}
        </div>

        {/* Stats bar */}
        {favorites.length > 0 && (
          <div
            className="flex flex-wrap gap-3 p-3 rounded-xl"
            style={{
              background: "oklch(0.09 0.03 285 / 0.6)",
              border: "1px solid oklch(0.2 0.07 290 / 0.5)",
            }}
          >
            <div className="flex items-center gap-1.5">
              <BarChart3
                className="h-3.5 w-3.5"
                style={{ color: "oklch(0.65 0.22 298)" }}
              />
              <span className="text-xs text-white/70 font-cairo">
                {favorites.length} أنمي
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <BookOpen
                className="h-3.5 w-3.5"
                style={{ color: "oklch(0.65 0.22 298)" }}
              />
              <span className="text-xs text-white/70 font-cairo">
                ~{estimatedHours} ساعة
              </span>
            </div>
            {statsGenres.map(([genre]) => (
              <Badge
                key={genre}
                className="text-[10px] h-5 px-2"
                style={{
                  background: "oklch(0.45 0.22 295 / 0.15)",
                  color: "oklch(0.72 0.18 298)",
                  border: "1px solid oklch(0.45 0.22 295 / 0.25)",
                }}
              >
                {genre}
              </Badge>
            ))}
          </div>
        )}
      </section>

      {favorites.length > 0 && (
        <div className="space-y-3">
          {/* Search + Controls */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                type="text"
                placeholder="ابحث في المفضلة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-9 text-right bg-card/50 border-primary/20 focus:border-primary/50 font-cairo"
                dir="rtl"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* View Toggle */}
            <div
              className="flex rounded-xl overflow-hidden"
              style={{ border: "1px solid oklch(0.28 0.1 292 / 0.4)" }}
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className="p-2 transition-all duration-200"
                style={{
                  background:
                    viewMode === "grid"
                      ? "linear-gradient(135deg, oklch(0.40 0.20 293), oklch(0.55 0.26 298))"
                      : "oklch(0.08 0.03 285)",
                  color: viewMode === "grid" ? "white" : "oklch(0.55 0.1 290)",
                }}
                data-ocid="favorites.toggle"
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className="p-2 transition-all duration-200"
                style={{
                  background:
                    viewMode === "list"
                      ? "linear-gradient(135deg, oklch(0.40 0.20 293), oklch(0.55 0.26 298))"
                      : "oklch(0.08 0.03 285)",
                  color: viewMode === "list" ? "white" : "oklch(0.55 0.1 290)",
                }}
                data-ocid="favorites.toggle"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <Select
              value={sortBy}
              onValueChange={(v) => handleSortChange(v as SortOption)}
            >
              <SelectTrigger className="flex-1 bg-card/50 border-primary/20 font-cairo text-sm h-9">
                <SelectValue placeholder="ترتيب حسب" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent" className="font-cairo">
                  الأحدث
                </SelectItem>
                <SelectItem value="oldest" className="font-cairo">
                  الأقدم
                </SelectItem>
                <SelectItem value="name-asc" className="font-cairo">
                  الاسم (أ - ي)
                </SelectItem>
                <SelectItem value="name-desc" className="font-cairo">
                  الاسم (ي - أ)
                </SelectItem>
                <SelectItem value="rating" className="font-cairo">
                  أعلى تقييم
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
            <div key={i} className="space-y-3 animate-pulse">
              <Skeleton className="aspect-[2/3] w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div
          className="flex flex-col items-center gap-4 py-16 text-center"
          data-ocid="favorites.empty_state"
        >
          <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Heart className="h-10 w-10 text-primary" />
          </div>
          <p className="text-muted-foreground text-lg font-cairo">
            قائمة المفضلات فارغة
          </p>
          <p className="text-sm text-muted-foreground font-cairo">
            ابدأ بإضافة الأنميات المفضلة لديك!
          </p>
        </div>
      ) : (
        <>
          {filteredAndSorted.length === 0 && searchQuery ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <Search className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-muted-foreground font-cairo">
                لا توجد نتائج لبحثك
              </p>
            </div>
          ) : (
            <>
              {filteredAndSorted.length < favorites.length && (
                <p className="text-xs text-muted-foreground font-cairo">
                  عرض {filteredAndSorted.length} من {favorites.length}
                </p>
              )}
              {viewMode === "grid" ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filteredAndSorted.map((animeId, idx) => (
                    <div
                      key={animeId}
                      className="relative animate-fade-in"
                      style={{ animationDelay: `${idx * 30}ms` }}
                      data-ocid={`favorites.item.${idx + 1}`}
                    >
                      <FavoriteAnimeCard
                        animeId={animeId}
                        onNavigateToDetail={onNavigateToDetail}
                        onDataLoaded={(data) =>
                          setAnimeData((prev) => ({ ...prev, [animeId]: data }))
                        }
                      />
                      {/* Watch status quick tag */}
                      <WatchStatusTag
                        animeId={animeId}
                        status={watchStatuses[animeId] ?? null}
                        onChange={handleWatchStatusChange}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredAndSorted.map((animeId, idx) => (
                    <div
                      key={animeId}
                      className="animate-fade-in"
                      style={{ animationDelay: `${idx * 20}ms` }}
                      data-ocid={`favorites.item.${idx + 1}`}
                    >
                      <FavoriteAnimeListItem
                        animeId={animeId}
                        onNavigateToDetail={onNavigateToDetail}
                        onDataLoaded={(data) =>
                          setAnimeData((prev) => ({ ...prev, [animeId]: data }))
                        }
                        watchStatus={watchStatuses[animeId] ?? null}
                        onStatusChange={handleWatchStatusChange}
                      />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

// Watch status pill
function WatchStatusTag({
  animeId,
  status,
  onChange,
}: {
  animeId: string;
  status: WatchStatus;
  onChange: (id: string, s: WatchStatus) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="absolute top-1 right-1" ref={ref}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((p) => !p);
        }}
        className="text-[9px] px-1.5 py-0.5 rounded-full font-cairo backdrop-blur-sm transition-all"
        style={{
          background: status
            ? WATCH_STATUS_COLORS[status]
            : "oklch(0.1 0.04 285 / 0.7)",
          color: status
            ? WATCH_STATUS_TEXT_COLORS[status]
            : "oklch(0.55 0.1 290)",
          border: `1px solid ${status ? `${WATCH_STATUS_TEXT_COLORS[status]}40` : "oklch(0.25 0.08 290 / 0.4)"}`,
        }}
      >
        {status ? WATCH_STATUS_LABELS[status] : "+"}
      </button>
      {open && (
        <div
          className="absolute top-full right-0 mt-1 rounded-xl overflow-hidden z-20 shadow-lg"
          style={{
            background: "oklch(0.1 0.04 290)",
            border: "1px solid oklch(0.25 0.08 290 / 0.5)",
            minWidth: "90px",
          }}
        >
          {(
            ["watching", "completed", "dropped"] as NonNullable<WatchStatus>[]
          ).map((s) => (
            <button
              key={s}
              type="button"
              className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-cairo hover:bg-purple-900/20 transition-all"
              style={{ color: WATCH_STATUS_TEXT_COLORS[s] }}
              onClick={(e) => {
                e.stopPropagation();
                onChange(animeId, status === s ? null : s);
                setOpen(false);
              }}
            >
              {WATCH_STATUS_LABELS[s]}
              {status === s && <Check className="h-3 w-3" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function FavoriteAnimeCard({
  animeId,
  onNavigateToDetail,
  onDataLoaded,
}: {
  animeId: string;
  onNavigateToDetail: (id: string) => void;
  onDataLoaded: (data: AnimeData) => void;
}) {
  const { data: anime, isLoading } = useFetchAnimeById(animeId);

  useEffect(() => {
    if (anime) onDataLoaded(anime);
  }, [anime, onDataLoaded]);

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        <Skeleton className="aspect-[2/3] w-full rounded-lg" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    );
  }
  if (!anime) return null;
  return <AnimeCard anime={anime} onNavigateToDetail={onNavigateToDetail} />;
}

function FavoriteAnimeListItem({
  animeId,
  onNavigateToDetail,
  onDataLoaded,
  watchStatus,
  onStatusChange,
}: {
  animeId: string;
  onNavigateToDetail: (id: string) => void;
  onDataLoaded: (data: AnimeData) => void;
  watchStatus: WatchStatus;
  onStatusChange: (id: string, s: WatchStatus) => void;
}) {
  const { data: anime, isLoading } = useFetchAnimeById(animeId);

  useEffect(() => {
    if (anime) onDataLoaded(anime);
  }, [anime, onDataLoaded]);

  if (isLoading) {
    return (
      <div
        className="flex gap-3 p-3 rounded-xl animate-pulse"
        style={{ background: "oklch(0.09 0.03 285)" }}
      >
        <Skeleton className="w-14 h-20 rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2 py-1">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    );
  }
  if (!anime) return null;

  return (
    <button
      type="button"
      className="w-full flex gap-3 p-3 rounded-xl transition-all duration-200 hover:brightness-110 text-right"
      style={{
        background: "oklch(0.09 0.03 285)",
        border: "1px solid oklch(0.2 0.07 290 / 0.5)",
      }}
      onClick={() => onNavigateToDetail(animeId)}
    >
      <img
        src={
          anime.images?.jpg?.image_url ||
          "/assets/generated/anime-poster-placeholder.dim_300x400.png"
        }
        alt={anime.title}
        className="w-14 h-20 object-cover rounded-lg flex-shrink-0"
        onError={(e) => {
          e.currentTarget.src =
            "/assets/generated/anime-poster-placeholder.dim_300x400.png";
        }}
      />
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <div>
          <h3 className="text-sm font-semibold text-white/90 font-cairo line-clamp-2">
            {anime.title}
          </h3>
          {anime.score && (
            <p className="text-xs text-yellow-400 font-cairo mt-0.5">
              ★ {anime.score.toFixed(1)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1">
          {watchStatus && (
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-cairo"
              style={{
                background: WATCH_STATUS_COLORS[watchStatus],
                color: WATCH_STATUS_TEXT_COLORS[watchStatus],
              }}
            >
              {WATCH_STATUS_LABELS[watchStatus]}
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const statuses: WatchStatus[] = [
                "watching",
                "completed",
                "dropped",
                null,
              ];
              const nextIdx =
                (statuses.indexOf(watchStatus) + 1) % statuses.length;
              onStatusChange(animeId, statuses[nextIdx]);
            }}
            className="text-[10px] text-white/30 hover:text-white/70 font-cairo transition-colors"
          >
            تغيير
          </button>
        </div>
      </div>
    </button>
  );
}

import { Skeleton } from "@/components/ui/skeleton";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Flame,
  Globe,
  Heart,
  History,
  Info,
  LogIn,
  Menu,
  Play,
  RefreshCw,
  Sparkles,
  Star,
  TrendingUp,
  Tv,
  User,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import NavigationDrawer from "../components/NavigationDrawer";
import {
  useGetAdminAnimes,
  useGetAllAdminEpisodes,
} from "../hooks/useAdminQueries";
import { useRefreshMetadata } from "../hooks/useEpisodeMetadata";
import { useHomeLatestEpisodes } from "../hooks/useHomeLatestEpisodes";
import type { LatestEpisodeCard } from "../hooks/useHomeLatestEpisodes";
import {
  GENRE_CHIPS,
  type WatchHistoryEntry,
  getWatchHistory,
  useAnimeByGenre,
  useAwardWinners,
  useChinesePicks,
  useLatestReleases,
  useMostFavorited,
  useMostPopular,
  useMostWatchedMovies,
  useTopRated,
  useTrendingThisYear,
  useTrendingToday,
} from "../hooks/useHomeSections";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useNavigationDrawer } from "../hooks/useNavigationDrawer";
import { useFetchTopAnime } from "../hooks/useQueries";
import type { AnimeData } from "../hooks/useQueries";
import type { AdminAnime, AdminEpisode } from "../types/adminTypes";

type Page =
  | "home"
  | "search"
  | "detail"
  | "favorites"
  | "watched"
  | "settings"
  | "privacy"
  | "copyright"
  | "appinfo"
  | "contact"
  | "about"
  | "news"
  | "newsArticle"
  | "schedule"
  | "office"
  | "auth"
  | "assistant"
  | "seasons"
  | "characters"
  | "favoriteCharacters"
  | "characterDetail";

interface HomePageProps {
  onNavigateToDetail: (animeId: string) => void;
  onNavigateToCharacterDetail?: (characterId: string) => void;
  onNavigate?: (page: Page) => void;
  hasSession?: boolean;
  onLoginRequest?: () => void;
  onPlayAdminEpisode?: (episode: AdminEpisode, animes: AdminAnime[]) => void;
  onPlayLatestEpisode?: (episodeId: string, animeId: string) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatWatchDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("ar-SA", { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

// ─── Hero Banner ─────────────────────────────────────────────────────────────
function HeroBanner({
  animeList,
  onNavigateToDetail,
}: {
  animeList: AnimeData[];
  onNavigateToDetail: (id: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const featured = animeList[index];

  const goTo = (next: number) => {
    if (transitioning) return;
    setTransitioning(true);
    setTimeout(() => {
      setIndex(next);
      setTransitioning(false);
    }, 400);
  };

  const prev = () => goTo((index - 1 + animeList.length) % animeList.length);
  const next = () => goTo((index + 1) % animeList.length);

  // biome-ignore lint/correctness/useExhaustiveDependencies: next captured via closure
  useEffect(() => {
    if (animeList.length === 0) return;
    const timer = setInterval(() => {
      goTo((index + 1) % animeList.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [animeList.length, index]);

  if (!featured) {
    return (
      <div className="w-full bg-black" style={{ height: "62vh" }}>
        <Skeleton
          className="w-full h-full"
          style={{ background: "oklch(0.1 0.04 290 / 0.5)" }}
        />
      </div>
    );
  }

  const posterUrl =
    featured.images?.jpg?.large_image_url ||
    featured.images?.jpg?.image_url ||
    "";
  const isMovie = featured.type?.toLowerCase() === "movie";

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: "62vh", background: "#000" }}
    >
      <img
        key={featured.mal_id}
        src={posterUrl}
        alt={featured.title}
        className="absolute inset-0 w-full h-full object-cover object-top"
        style={{
          transition: "opacity 0.5s ease, transform 0.8s ease",
          opacity: transitioning ? 0 : 1,
          transform: transitioning ? "scale(1.04)" : "scale(1)",
        }}
        onError={(e) => {
          (e.target as HTMLImageElement).src =
            "/assets/generated/anime-bg-1.dim_1200x800.png";
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent" />
      <div
        className="absolute bottom-0 left-0 right-0 h-48 animate-pulse-glow"
        style={{
          background:
            "linear-gradient(to top, oklch(0.28 0.16 292 / 0.5), transparent)",
          animationDuration: "3s",
        }}
      />

      <button
        type="button"
        onClick={prev}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center text-white transition-all duration-200 active:scale-90"
        style={{
          background: "oklch(0.1 0.03 285 / 0.6)",
          backdropFilter: "blur(8px)",
          border: "1px solid oklch(0.45 0.22 295 / 0.3)",
        }}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={next}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center text-white transition-all duration-200 active:scale-90"
        style={{
          background: "oklch(0.1 0.03 285 / 0.6)",
          backdropFilter: "blur(8px)",
          border: "1px solid oklch(0.45 0.22 295 / 0.3)",
        }}
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div
        className="absolute bottom-0 left-0 right-0 px-5 pb-8 z-10"
        dir="rtl"
        style={{
          transition: "opacity 0.4s ease, transform 0.4s ease",
          opacity: transitioning ? 0 : 1,
          transform: transitioning ? "translateY(8px)" : "translateY(0)",
        }}
      >
        <div className="flex items-center gap-2 mb-3">
          <span
            className="text-xs font-cairo font-bold px-2.5 py-1 rounded-full text-white"
            style={{
              background: isMovie
                ? "linear-gradient(135deg, oklch(0.45 0.18 30), oklch(0.55 0.22 40))"
                : "linear-gradient(135deg, oklch(0.35 0.2 293), oklch(0.55 0.26 298))",
            }}
          >
            {isMovie ? "🎬 فيلم" : "📺 مسلسل"}
          </span>
          {featured.score && (
            <span
              className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.55 0.18 75), oklch(0.65 0.22 85))",
                color: "#000",
              }}
            >
              <Star className="w-3 h-3 fill-current" />
              {featured.score}
            </span>
          )}
        </div>
        <h1
          className="text-3xl font-black font-cairo leading-tight mb-2 line-clamp-2 text-white"
          style={{
            textShadow:
              "0 0 20px oklch(0.62 0.3 300 / 0.7), 0 0 40px oklch(0.62 0.3 300 / 0.4)",
          }}
        >
          {featured.title}
        </h1>
        <div className="flex items-center gap-3 mb-3 flex-wrap">
          {featured.year && (
            <span className="text-white/60 text-sm font-cairo">
              {featured.year}
            </span>
          )}
          {featured.episodes && (
            <span className="text-white/60 text-sm font-cairo">
              {featured.episodes} حلقة
            </span>
          )}
        </div>
        {featured.synopsis && (
          <p className="text-white/55 text-xs leading-relaxed line-clamp-2 mb-5 max-w-sm font-cairo">
            {featured.synopsis}
          </p>
        )}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigateToDetail(featured.mal_id.toString())}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold font-cairo text-white transition-all duration-300 active:scale-95"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.4 0.22 293), oklch(0.58 0.28 298))",
              boxShadow:
                "0 0 14px oklch(0.55 0.28 298 / 0.55), 0 4px 15px oklch(0.4 0.22 293 / 0.4)",
            }}
          >
            <Play className="w-4 h-4 fill-white" />
            مشاهدة الآن
          </button>
          <button
            type="button"
            onClick={() => onNavigateToDetail(featured.mal_id.toString())}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold font-cairo text-white/80 hover:text-white transition-all duration-200"
            style={{
              background: "oklch(0.12 0.04 285 / 0.7)",
              backdropFilter: "blur(8px)",
              border: "1px solid oklch(0.4 0.18 290 / 0.5)",
            }}
          >
            <Info className="w-4 h-4" />
            التفاصيل
          </button>
        </div>
      </div>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
        {animeList.slice(0, 5).map((_item, i) => (
          <button
            type="button"
            // biome-ignore lint/suspicious/noArrayIndexKey: dot indicators
            key={i}
            onClick={() => goTo(i)}
            className="rounded-full transition-all duration-400"
            style={{
              width: i === index % 5 ? "20px" : "6px",
              height: "6px",
              background:
                i === index % 5
                  ? "linear-gradient(90deg, oklch(0.55 0.28 298), oklch(0.68 0.3 302))"
                  : "oklch(0.4 0.08 290 / 0.6)",
              boxShadow:
                i === index % 5 ? "0 0 8px oklch(0.62 0.3 300 / 0.6)" : "none",
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Anime Card (poster-only) ─────────────────────────────────────────────────
function AnimeCard({
  anime,
  onNavigateToDetail,
}: {
  anime: AnimeData;
  onNavigateToDetail: (id: string) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const isMovie = anime.type?.toLowerCase() === "movie";
  const posterUrl = imgError
    ? "/assets/generated/anime-poster-placeholder.dim_300x400.png"
    : anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url;

  return (
    <button
      type="button"
      className="flex-shrink-0 cursor-pointer text-right group"
      style={{ width: "136px" }}
      onClick={() => onNavigateToDetail(anime.mal_id.toString())}
    >
      <div
        className="relative rounded-xl overflow-hidden transition-all duration-300 group-hover:scale-[1.03] mb-2"
        style={{ aspectRatio: "2/3", boxShadow: "0 2px 8px #0008" }}
      >
        <img
          src={posterUrl}
          alt={anime.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setImgError(true)}
          loading="lazy"
        />
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{ boxShadow: "inset 0 0 0 1.5px oklch(0.55 0.26 298 / 0.7)" }}
        />
        {anime.score && (
          <div
            className="absolute top-2 right-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-bold text-black"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.6 0.2 80), oklch(0.7 0.22 88))",
            }}
          >
            {anime.score}
            <Star className="w-2.5 h-2.5 fill-black ml-0.5" />
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pt-8 pb-2 px-2">
          <span
            className="text-[10px] font-cairo font-bold px-1.5 py-0.5 rounded"
            style={{
              background: isMovie
                ? "oklch(0.45 0.18 30 / 0.8)"
                : "oklch(0.35 0.2 293 / 0.8)",
              color: "white",
            }}
          >
            {isMovie ? "فيلم" : "مسلسل"}
          </span>
        </div>
      </div>
      <p className="text-white text-[11px] font-cairo font-medium line-clamp-2 leading-snug">
        {anime.title}
      </p>
      {anime.year && (
        <p className="text-purple-400/60 text-[10px] font-cairo mt-0.5">
          {anime.year}
        </p>
      )}
    </button>
  );
}

// ─── Admin Anime Card ─────────────────────────────────────────────────────────
function AdminAnimeCard({
  anime,
  onClick,
}: { anime: AdminAnime; onClick: (id: string) => void }) {
  const [imgError, setImgError] = useState(false);
  const posterUrl = imgError
    ? "/assets/generated/anime-poster-placeholder.dim_300x400.png"
    : anime.imageUrl ||
      "/assets/generated/anime-poster-placeholder.dim_300x400.png";
  return (
    <button
      type="button"
      className="flex-shrink-0 cursor-pointer text-right group"
      style={{ width: "130px" }}
      onClick={() => onClick(`admin-${anime.id}`)}
    >
      <div
        className="relative rounded-xl overflow-hidden mb-2 transition-all duration-300 group-hover:scale-[1.03]"
        style={{ aspectRatio: "2/3" }}
      >
        <img
          src={posterUrl}
          alt={anime.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setImgError(true)}
          loading="lazy"
        />
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{ boxShadow: "inset 0 0 0 1.5px oklch(0.55 0.26 298 / 0.7)" }}
        />
        <div
          className="absolute top-2 right-2 text-white text-[10px] font-bold font-cairo px-1.5 py-0.5 rounded animate-pulse-glow"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.38 0.2 293), oklch(0.55 0.26 298))",
            animationDuration: "2s",
          }}
        >
          جديد
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pt-8 pb-1.5 px-2">
          <span className="text-white/90 text-xs font-cairo">
            {anime.genre || "أنمي"}
          </span>
        </div>
      </div>
      <p className="text-white text-xs font-cairo font-medium line-clamp-2 leading-snug">
        {anime.name}
      </p>
    </button>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────
function SectionHeader({
  title,
  icon,
  scrollRef,
  badge,
}: {
  title: string;
  icon?: React.ReactNode;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  badge?: React.ReactNode;
}) {
  const scrollBy = (dir: "left" | "right") => {
    scrollRef.current?.scrollBy({
      left: dir === "left" ? -300 : 300,
      behavior: "smooth",
    });
  };
  return (
    <div className="flex items-center justify-between px-4 mb-3" dir="rtl">
      <div className="flex items-center gap-2.5">
        <div
          className="w-1 h-6 rounded-full flex-shrink-0"
          style={{
            background:
              "linear-gradient(to bottom, oklch(0.62 0.3 300), oklch(0.38 0.2 293))",
            boxShadow: "0 0 8px oklch(0.55 0.28 298 / 0.5)",
          }}
        />
        {icon && <span className="text-base">{icon}</span>}
        <h2 className="text-lg font-black text-white font-cairo">{title}</h2>
        {badge}
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => scrollBy("right")}
          className="w-7 h-7 rounded-full flex items-center justify-center text-purple-300 transition-all duration-200 hover:text-white active:scale-90"
          style={{
            background: "oklch(0.18 0.06 290 / 0.6)",
            border: "1px solid oklch(0.35 0.16 292 / 0.4)",
          }}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollBy("left")}
          className="w-7 h-7 rounded-full flex items-center justify-center text-purple-300 transition-all duration-200 hover:text-white active:scale-90"
          style={{
            background: "oklch(0.18 0.06 290 / 0.6)",
            border: "1px solid oklch(0.35 0.16 292 / 0.4)",
          }}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ─── Section Error State ──────────────────────────────────────────────────────
function SectionError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      className="mx-4 py-6 rounded-xl flex items-center justify-between px-4"
      style={{
        background: "oklch(0.1 0.04 290 / 0.4)",
        border: "1px solid oklch(0.3 0.12 292 / 0.3)",
      }}
      dir="rtl"
    >
      <p className="text-white/50 text-sm font-cairo">تعذّر تحميل هذا القسم</p>
      <button
        type="button"
        onClick={onRetry}
        className="text-purple-400 text-xs font-cairo hover:text-purple-300 transition-colors"
      >
        إعادة المحاولة
      </button>
    </div>
  );
}

// ─── Section Skeleton ─────────────────────────────────────────────────────────
function SectionSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="flex gap-3 px-4 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => {
        const key = `skeleton-${i}`;
        return (
          <div
            key={key}
            className="flex-shrink-0 rounded-xl overflow-hidden shimmer"
            style={{ width: "136px", aspectRatio: "2/3" }}
          />
        );
      })}
    </div>
  );
}

// ─── Section Divider ──────────────────────────────────────────────────────────
function SectionDivider() {
  return (
    <div
      className="mx-4 my-5 h-px"
      style={{
        background:
          "linear-gradient(to left, transparent, oklch(0.38 0.18 292 / 0.5), oklch(0.55 0.26 298 / 0.3), transparent)",
      }}
    />
  );
}

// ─── Horizontal Section Wrapper ───────────────────────────────────────────────
function HSection({
  title,
  icon,
  isLoading,
  isError,
  onRetry,
  badge,
  children,
  bg,
}: {
  title: string;
  icon: React.ReactNode;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  badge?: React.ReactNode;
  children: React.ReactNode;
  bg?: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  return (
    <section className="mb-2 py-4" style={{ background: bg || "transparent" }}>
      <SectionHeader
        title={title}
        icon={icon}
        scrollRef={scrollRef}
        badge={badge}
      />
      {isLoading ? (
        <SectionSkeleton />
      ) : isError ? (
        <SectionError onRetry={onRetry ?? (() => {})} />
      ) : (
        <div
          ref={scrollRef}
          className="flex gap-3 px-4 overflow-x-auto hide-scrollbar pb-2"
        >
          {children}
        </div>
      )}
    </section>
  );
}

// ─── Watch History Card ───────────────────────────────────────────────────────
function WatchHistoryCard({
  entry,
  onClick,
}: {
  entry: WatchHistoryEntry;
  onClick: (animeId: string) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const imgSrc = imgError
    ? "/assets/generated/anime-poster-placeholder.dim_300x400.png"
    : entry.animeImage ||
      "/assets/generated/anime-poster-placeholder.dim_300x400.png";
  return (
    <button
      type="button"
      className="flex-shrink-0 cursor-pointer text-right group"
      style={{ width: "130px" }}
      onClick={() => onClick(entry.animeId)}
    >
      <div
        className="relative rounded-xl overflow-hidden mb-2 transition-all duration-300 group-hover:scale-[1.03]"
        style={{ aspectRatio: "2/3" }}
      >
        <img
          src={imgSrc}
          alt={entry.animeName}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setImgError(true)}
          loading="lazy"
        />
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{ boxShadow: "inset 0 0 0 1.5px oklch(0.55 0.26 298 / 0.7)" }}
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent pb-2 px-2">
          <span
            className="text-[11px] font-cairo font-bold px-1.5 py-0.5 rounded text-white"
            style={{ background: "oklch(0.38 0.2 293 / 0.85)" }}
          >
            ح {entry.episodeNumber}
          </span>
        </div>
      </div>
      <p className="text-white text-[11px] font-cairo font-medium line-clamp-2 leading-snug">
        {entry.animeName}
      </p>
      <p className="text-purple-400/60 text-[10px] font-cairo mt-0.5">
        {formatWatchDate(entry.watchedAt)}
      </p>
    </button>
  );
}

// ─── Recent Watches Section ───────────────────────────────────────────────────
function RecentWatchesSection({
  onNavigateToDetail,
}: { onNavigateToDetail: (id: string) => void }) {
  const [history, setHistory] = useState<WatchHistoryEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHistory(getWatchHistory());
  }, []);

  if (history.length === 0) return null;

  return (
    <section className="mb-2 py-4" data-ocid="recent_watches.section">
      <SectionHeader
        title="آخر المشاهدات"
        icon={<History className="w-4 h-4 text-purple-400" />}
        scrollRef={scrollRef}
      />
      <div
        ref={scrollRef}
        className="flex gap-3 px-4 overflow-x-auto hide-scrollbar pb-2"
      >
        {history.map((entry, idx) => (
          <WatchHistoryCard
            // biome-ignore lint/suspicious/noArrayIndexKey: ordered history
            key={idx}
            entry={entry}
            onClick={onNavigateToDetail}
          />
        ))}
      </div>
    </section>
  );
}

// ─── Popular Genres Section ───────────────────────────────────────────────────
function PopularGenresSection({
  onNavigateToDetail,
}: { onNavigateToDetail: (id: string) => void }) {
  const [activeGenre, setActiveGenre] = useState(GENRE_CHIPS[0]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const {
    data = [],
    isLoading,
    isError,
    refetch,
  } = useAnimeByGenre(activeGenre.id);

  return (
    <section className="mb-2 py-4" data-ocid="popular_genres.section">
      <div className="flex items-center gap-2.5 px-4 mb-3" dir="rtl">
        <div
          className="w-1 h-6 rounded-full flex-shrink-0"
          style={{
            background:
              "linear-gradient(to bottom, oklch(0.62 0.3 300), oklch(0.38 0.2 293))",
            boxShadow: "0 0 8px oklch(0.55 0.28 298 / 0.5)",
          }}
        />
        <Zap className="w-4 h-4 text-purple-400" />
        <h2 className="text-lg font-black text-white font-cairo">
          الأنواع الشائعة
        </h2>
      </div>

      {/* Genre chips */}
      <div className="flex gap-2 px-4 pb-3 overflow-x-auto hide-scrollbar">
        {GENRE_CHIPS.map((g) => (
          <button
            type="button"
            key={g.id}
            data-ocid="popular_genres.tab"
            onClick={() => setActiveGenre(g)}
            className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-cairo font-semibold transition-all duration-300 active:scale-95"
            style={
              activeGenre.id === g.id
                ? {
                    background:
                      "linear-gradient(135deg, oklch(0.35 0.2 293), oklch(0.55 0.28 298))",
                    boxShadow: "0 0 10px oklch(0.55 0.28 298 / 0.5)",
                    color: "white",
                    border: "1px solid transparent",
                  }
                : {
                    background: "oklch(0.12 0.04 285)",
                    color: "oklch(0.65 0.18 295)",
                    border: "1px solid oklch(0.3 0.12 292 / 0.5)",
                  }
            }
          >
            {g.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <SectionSkeleton />
      ) : isError ? (
        <SectionError onRetry={refetch} />
      ) : (
        <div
          ref={scrollRef}
          className="flex gap-3 px-4 overflow-x-auto hide-scrollbar pb-2"
        >
          {data.map((anime) => (
            <AnimeCard
              key={anime.mal_id}
              anime={anime}
              onNavigateToDetail={onNavigateToDetail}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// ─── Latest Episode Card ──────────────────────────────────────────────────────
function LatestEpCard({
  card,
  onClick,
}: { card: LatestEpisodeCard; onClick: (card: LatestEpisodeCard) => void }) {
  const [imgError, setImgError] = useState(false);
  const imageUrl = imgError
    ? "/assets/generated/anime-poster-placeholder.dim_300x400.png"
    : card.thumbnail || card.animeImage || "";

  return (
    <button
      type="button"
      data-ocid={`latest_episodes.item.${card.episodeId}`}
      className="flex-shrink-0 cursor-pointer text-right group"
      style={{ width: "130px" }}
      onClick={() => onClick(card)}
    >
      <div
        className="relative rounded-xl overflow-hidden mb-2 transition-all duration-300 group-hover:scale-[1.04]"
        style={{ aspectRatio: "2/3", boxShadow: "0 2px 10px #0009" }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={card.animeTitle}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.15 0.08 290), oklch(0.22 0.12 292))",
            }}
          >
            <Tv className="w-8 h-8 text-purple-400/60" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{
            boxShadow:
              "inset 0 0 0 1.5px oklch(0.55 0.26 298 / 0.8), 0 0 15px oklch(0.55 0.26 298 / 0.3)",
          }}
        />
        <div
          className="absolute top-2 right-2 text-white text-[10px] font-bold font-cairo px-1.5 py-0.5 rounded"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.5 0.24 30), oklch(0.6 0.28 40))",
          }}
        >
          جديد
        </div>
        <div className="absolute bottom-0 left-0 right-0 pb-2 px-2">
          <span
            className="text-[11px] font-cairo font-bold px-1.5 py-0.5 rounded text-white"
            style={{ background: "oklch(0.38 0.2 293 / 0.85)" }}
          >
            الحلقة {card.episodeNumber}
          </span>
        </div>
      </div>
      <p className="text-white text-xs font-cairo font-semibold line-clamp-2 leading-snug">
        {card.animeTitle}
      </p>
      {card.episodeTitle && (
        <p className="text-purple-400/60 text-[11px] font-cairo mt-0.5 line-clamp-1">
          {card.episodeTitle}
        </p>
      )}
    </button>
  );
}

// ─── Latest Episodes Section ──────────────────────────────────────────────────
function LatestEpisodesSection({
  onPlayEpisode,
}: { onPlayEpisode?: (episodeId: string, animeId: string) => void }) {
  const {
    data: latestEpisodes = [],
    isLoading,
    isFetching,
  } = useHomeLatestEpisodes();
  const { data: allEpisodes = [] } = useGetAllAdminEpisodes();
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleCardClick = (episodeId: string, animeId: string) => {
    if (!onPlayEpisode) return;
    const exists = allEpisodes.some((e) => e.id === episodeId);
    if (exists || allEpisodes.length === 0) onPlayEpisode(episodeId, animeId);
  };

  const refreshBadge = (
    <span
      className="flex items-center gap-1 text-[10px] text-purple-400 font-cairo"
      title="يتحدث تلقائياً كل دقيقة"
    >
      <RefreshCw className={`w-3 h-3 ${isFetching ? "animate-spin" : ""}`} />
      مباشر
    </span>
  );

  return (
    <section className="mb-2 py-4" data-ocid="latest_episodes.section">
      <SectionHeader
        title="أحدث الحلقات"
        icon={<Clock className="w-4 h-4 text-purple-400" />}
        scrollRef={scrollRef}
        badge={refreshBadge}
      />
      {isLoading ? (
        <SectionSkeleton />
      ) : latestEpisodes.length === 0 ? (
        <div
          data-ocid="latest_episodes.empty_state"
          className="mx-4 py-8 rounded-2xl flex flex-col items-center justify-center gap-3"
          dir="rtl"
          style={{
            background: "oklch(0.1 0.04 290 / 0.4)",
            border: "1px solid oklch(0.3 0.12 292 / 0.3)",
          }}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ background: "oklch(0.18 0.1 292 / 0.5)" }}
          >
            <Tv className="w-7 h-7 text-purple-400/70" />
          </div>
          <p className="text-white/60 text-sm font-cairo text-center">
            لا توجد حلقات متاحة حالياً
          </p>
          <p className="text-white/30 text-xs font-cairo text-center">
            أضف حلقات من لوحة التحكم لتظهر هنا
          </p>
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex gap-3 px-4 overflow-x-auto hide-scrollbar pb-2"
        >
          {latestEpisodes.map((card) => (
            <LatestEpCard
              key={card.episodeId}
              card={card}
              onClick={() => handleCardClick(card.episodeId, card.animeId)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// ─── Recently Added (admin) Section ───────────────────────────────────────────
function RecentlyAddedSection({
  onNavigateToDetail,
}: { onNavigateToDetail: (id: string) => void }) {
  const { data: adminAnimes = [], isLoading, isFetching } = useGetAdminAnimes();
  const scrollRef = useRef<HTMLDivElement>(null);

  const sorted = [...adminAnimes]
    .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
    .slice(0, 12);

  const badge = (
    <span className="flex items-center gap-1 text-[10px] text-purple-400 font-cairo">
      <RefreshCw className={`w-3 h-3 ${isFetching ? "animate-spin" : ""}`} />
      مباشر
    </span>
  );

  return (
    <section className="mb-2 py-4" data-ocid="recently_added.section">
      <SectionHeader
        title="أضيف مؤخراً"
        icon={<Sparkles className="w-4 h-4 text-purple-400" />}
        scrollRef={scrollRef}
        badge={badge}
      />
      {isLoading ? (
        <SectionSkeleton />
      ) : sorted.length === 0 ? (
        <div
          className="mx-4 py-6 rounded-xl flex items-center justify-center"
          dir="rtl"
          style={{
            background: "oklch(0.1 0.04 290 / 0.4)",
            border: "1px solid oklch(0.3 0.12 292 / 0.3)",
          }}
        >
          <p className="text-white/40 text-sm font-cairo">
            لا توجد أنميات مضافة حالياً
          </p>
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex gap-3 px-4 overflow-x-auto hide-scrollbar pb-2"
        >
          {sorted.map((anime) => (
            <AdminAnimeCard
              key={anime.id}
              anime={anime}
              onClick={onNavigateToDetail}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// ─── ZenxAnime Header ─────────────────────────────────────────────────────────
function ZenxHeader({
  onMenuClick,
  isLoggedIn,
  onLoginRequest,
}: {
  onMenuClick?: () => void;
  isLoggedIn?: boolean;
  onLoginRequest?: () => void;
}) {
  return (
    <header
      className="sticky top-0 z-40 w-full"
      dir="rtl"
      style={{
        background: "oklch(0.05 0.02 285 / 0.92)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid oklch(0.28 0.12 292 / 0.4)",
        boxShadow: "0 2px 20px oklch(0.28 0.16 292 / 0.3)",
      }}
    >
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.38 0.2 293), oklch(0.55 0.26 298))",
              boxShadow: "0 0 12px oklch(0.55 0.26 298 / 0.5)",
            }}
          >
            <img
              src="/assets/generated/zenx-logo.dim_256x256.png"
              alt="Z"
              className="w-6 h-6 rounded-full object-cover"
              onError={(e) => {
                const el = e.target as HTMLImageElement;
                el.style.display = "none";
                const parent = el.parentElement;
                if (parent)
                  parent.innerHTML =
                    '<span class="text-white font-black text-base font-cairo">Z</span>';
              }}
            />
          </div>
          <span
            className="text-xl font-black font-cairo tracking-wide"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.75 0.2 300), oklch(0.92 0.1 300), oklch(0.65 0.28 298))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              filter: "drop-shadow(0 0 8px oklch(0.62 0.3 300 / 0.5))",
            }}
          >
            ZenxAnime
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <button
              type="button"
              className="w-8 h-8 flex items-center justify-center text-purple-300 hover:text-white transition-all"
              aria-label="الملف الشخصي"
            >
              <User className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              data-ocid="header.login.button"
              onClick={onLoginRequest}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-white text-sm font-bold font-cairo transition-all duration-200 active:scale-95"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.38 0.2 293), oklch(0.55 0.26 298))",
                boxShadow: "0 0 10px oklch(0.5 0.24 296 / 0.4)",
              }}
              aria-label="تسجيل الدخول"
            >
              <LogIn className="w-3.5 h-3.5" />
              دخول
            </button>
          )}
          <button
            type="button"
            onClick={onMenuClick}
            className="w-9 h-9 flex items-center justify-center text-white/70 hover:text-white transition-all"
            aria-label="فتح القائمة"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>
    </header>
  );
}

// ─── Main HomePage ────────────────────────────────────────────────────────────
export default function HomePage({
  onNavigateToDetail,
  onNavigate,
  hasSession,
  onLoginRequest,
  onPlayLatestEpisode,
}: HomePageProps) {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity || !!hasSession;

  const { data: topAnime = [], isLoading: loadingTop } = useFetchTopAnime();

  const { mutate: refreshMetadata } = useRefreshMetadata();

  const {
    isOpen: drawerOpen,
    open: openDrawer,
    close: _closeDrawer,
    setIsOpen: setDrawerOpen,
  } = useNavigationDrawer();

  // biome-ignore lint/correctness/useExhaustiveDependencies: stable
  useEffect(() => {
    if (isAuthenticated) {
      refreshMetadata(undefined, { onError: () => {} });
    }
  }, [isAuthenticated]);

  const heroList = topAnime.slice(0, 5);

  const handleDrawerNavigate = (page: Page) => {
    if (onNavigate) onNavigate(page);
  };

  // Staggered section hooks — each loads independently
  const latestReleases = useLatestReleases();
  const trendingToday = useTrendingToday();
  const trendingYear = useTrendingThisYear();
  const mostPopular = useMostPopular();
  const topRated = useTopRated();
  const mostFavorited = useMostFavorited();
  const mostWatchedMovies = useMostWatchedMovies();
  const chinesePicks = useChinesePicks();
  const awardWinners = useAwardWinners();

  return (
    <div
      className="min-h-screen pb-20"
      style={{ background: "#0a0a0a" }}
      dir="rtl"
    >
      <NavigationDrawer
        isOpen={drawerOpen}
        onOpenChange={setDrawerOpen}
        currentPage="home"
        onNavigate={handleDrawerNavigate}
        isLoggedIn={isAuthenticated}
        onLoginRequest={onLoginRequest}
      />

      <ZenxHeader
        onMenuClick={openDrawer}
        isLoggedIn={isAuthenticated}
        onLoginRequest={onLoginRequest}
      />

      {/* Hero Banner */}
      {loadingTop ? (
        <div className="w-full shimmer" style={{ height: "62vh" }} />
      ) : (
        <HeroBanner
          animeList={heroList}
          onNavigateToDetail={onNavigateToDetail}
        />
      )}

      {/* Content sections */}
      <div
        className="pt-4"
        style={{
          background:
            "linear-gradient(to bottom, oklch(0.07 0.03 288) 0%, #0a0a0a 80px)",
        }}
      >
        {/* 1. آخر المشاهدات */}
        <RecentWatchesSection onNavigateToDetail={onNavigateToDetail} />

        <SectionDivider />

        {/* 2. الإصدارات الحديثة */}
        <HSection
          title="الإصدارات الحديثة"
          icon={<Sparkles className="w-4 h-4 text-purple-400" />}
          isLoading={latestReleases.isLoading}
          isError={latestReleases.isError}
          onRetry={latestReleases.refetch}
          bg="oklch(0.055 0.015 285)"
        >
          {(latestReleases.data || []).map((anime) => (
            <AnimeCard
              key={anime.mal_id}
              anime={anime}
              onNavigateToDetail={onNavigateToDetail}
            />
          ))}
        </HSection>

        <SectionDivider />

        {/* 3. الأنواع الشائعة */}
        <PopularGenresSection onNavigateToDetail={onNavigateToDetail} />

        <SectionDivider />

        {/* 4. الرائج هذا اليوم */}
        <HSection
          title="الرائج هذا اليوم"
          icon={<Flame className="w-4 h-4 text-orange-400" />}
          isLoading={trendingToday.isLoading}
          isError={trendingToday.isError}
          onRetry={trendingToday.refetch}
          bg="oklch(0.055 0.015 285)"
        >
          {(trendingToday.data || []).map((anime) => (
            <AnimeCard
              key={anime.mal_id}
              anime={anime}
              onNavigateToDetail={onNavigateToDetail}
            />
          ))}
        </HSection>

        <SectionDivider />

        {/* 5. الرائج هذا العام */}
        <HSection
          title="الرائج هذا العام"
          icon={<TrendingUp className="w-4 h-4 text-green-400" />}
          isLoading={trendingYear.isLoading}
          isError={trendingYear.isError}
          onRetry={trendingYear.refetch}
        >
          {(trendingYear.data || []).map((anime) => (
            <AnimeCard
              key={anime.mal_id}
              anime={anime}
              onNavigateToDetail={onNavigateToDetail}
            />
          ))}
        </HSection>

        <SectionDivider />

        {/* 6. الأكثر شهرة */}
        <HSection
          title="الأكثر شهرة"
          icon={<Star className="w-4 h-4 text-yellow-400" />}
          isLoading={mostPopular.isLoading}
          isError={mostPopular.isError}
          onRetry={mostPopular.refetch}
          bg="oklch(0.055 0.015 285)"
        >
          {(mostPopular.data || []).map((anime) => (
            <AnimeCard
              key={anime.mal_id}
              anime={anime}
              onNavigateToDetail={onNavigateToDetail}
            />
          ))}
        </HSection>

        <SectionDivider />

        {/* 7. أعلى تقييم */}
        <HSection
          title="أعلى تقييم"
          icon={<Star className="w-4 h-4 text-amber-400" />}
          isLoading={topRated.isLoading}
          isError={topRated.isError}
          onRetry={topRated.refetch}
        >
          {(topRated.data || []).map((anime) => (
            <AnimeCard
              key={anime.mal_id}
              anime={anime}
              onNavigateToDetail={onNavigateToDetail}
            />
          ))}
        </HSection>

        <SectionDivider />

        {/* 8. الأنمي الأكثر إعجاباً */}
        <HSection
          title="الأنمي الأكثر إعجاباً"
          icon={<Heart className="w-4 h-4 text-red-400" />}
          isLoading={mostFavorited.isLoading}
          isError={mostFavorited.isError}
          onRetry={mostFavorited.refetch}
          bg="oklch(0.055 0.015 285)"
        >
          {(mostFavorited.data || []).map((anime) => (
            <AnimeCard
              key={anime.mal_id}
              anime={anime}
              onNavigateToDetail={onNavigateToDetail}
            />
          ))}
        </HSection>

        <SectionDivider />

        {/* 9. الأفلام الأكثر مشاهدة */}
        <HSection
          title="الأفلام الأكثر مشاهدة"
          icon={<Film className="w-4 h-4 text-blue-400" />}
          isLoading={mostWatchedMovies.isLoading}
          isError={mostWatchedMovies.isError}
          onRetry={mostWatchedMovies.refetch}
        >
          {(mostWatchedMovies.data || []).map((anime) => (
            <AnimeCard
              key={anime.mal_id}
              anime={anime}
              onNavigateToDetail={onNavigateToDetail}
            />
          ))}
        </HSection>

        <SectionDivider />

        {/* 10. اختيارات صينية شهيرة */}
        <HSection
          title="اختيارات صينية شهيرة"
          icon={<Globe className="w-4 h-4 text-red-400" />}
          isLoading={chinesePicks.isLoading}
          isError={chinesePicks.isError}
          onRetry={chinesePicks.refetch}
          bg="oklch(0.055 0.015 285)"
        >
          {(chinesePicks.data || []).map((anime) => (
            <AnimeCard
              key={anime.mal_id}
              anime={anime}
              onNavigateToDetail={onNavigateToDetail}
            />
          ))}
        </HSection>

        <SectionDivider />

        {/* 11. اختيارات الجوائز */}
        <HSection
          title="اختيارات الجوائز 🏆"
          icon={<Award className="w-4 h-4 text-yellow-400" />}
          isLoading={awardWinners.isLoading}
          isError={awardWinners.isError}
          onRetry={awardWinners.refetch}
        >
          {(awardWinners.data || []).map((anime) => (
            <AnimeCard
              key={anime.mal_id}
              anime={anime}
              onNavigateToDetail={onNavigateToDetail}
            />
          ))}
        </HSection>

        <SectionDivider />

        {/* 12. أضيف مؤخراً */}
        <RecentlyAddedSection onNavigateToDetail={onNavigateToDetail} />

        <SectionDivider />

        {/* أحدث الحلقات (from admin) */}
        <LatestEpisodesSection onPlayEpisode={onPlayLatestEpisode} />
      </div>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bookmark,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Film,
  Heart,
  MessageSquare,
  Play,
  RotateCcw,
  Star,
  Tv,
} from "lucide-react";
import type React from "react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { normalizeStatus } from "../components/AnimeStatusBadge";
import EpisodeCommentsPanel from "../components/EpisodeCommentsPanel";
import EpisodeRow from "../components/EpisodeRow";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddFavorite,
  useFetchAnimeById,
  useFetchAnimeEpisodes,
  useGetFavorites,
  useRemoveFavorite,
} from "../hooks/useQueries";
import {
  useGetWatchedEpisodes,
  useMarkEpisodeWatched,
} from "../hooks/useWatchedEpisodes";
import { getArcsForAnime, groupEpisodesByArc } from "../utils/episodeArcs";
import { getEpisodeUrl } from "../utils/episodeMediaMap";
import { buildFreeSourceLinks } from "../utils/freeSources";
import { getSafeFallbackVideoUrl } from "../utils/freeSources";

export interface PlayerInput {
  videoUrl: string;
  title: string;
  subtitles?: { url: string; label: string; language: string }[];
  qualityOptions?: { url: string; label: string }[];
  onNextEpisode?: () => void;
  animeId?: string;
  episodeId?: string;
}

interface AnimeDetailPageProps {
  animeId: string;
  initialEpisodeId?: string | null;
  onBack: () => void;
  onOpenPlayer: (input: PlayerInput) => void;
}

const EPISODE_DURATIONS = [
  "21:05",
  "21:04",
  "21:05",
  "21:03",
  "21:05",
  "21:02",
  "21:05",
  "21:04",
  "21:05",
  "21:03",
];

function getEpisodeDuration(episodeNumber: number): string {
  return EPISODE_DURATIONS[(episodeNumber - 1) % EPISODE_DURATIONS.length];
}

function formatArabicNumber(n: number): string {
  if (!n) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return n.toString();
}

function getSeasonArabic(season?: string): string {
  const map: Record<string, string> = {
    spring: "ربيع",
    summer: "صيف",
    fall: "خريف",
    winter: "شتاء",
  };
  return season ? map[season.toLowerCase()] || season : "";
}

function getStatusArabic(status?: string): string {
  if (!status) return "";
  const normalized = normalizeStatus(status);
  if (normalized === "ongoing") return "يعرض حالياً";
  if (normalized === "completed") return "منتهي";
  if (normalized === "upcoming") return "قادم";
  return status;
}

function getTypeArabic(type?: string): string {
  const map: Record<string, string> = {
    TV: "مسلسل",
    Movie: "فيلم",
    OVA: "OVA",
    ONA: "ONA",
    Special: "خاص",
    Music: "موسيقى",
  };
  return type ? map[type] || type : "";
}

function translateGenre(genre: string): string {
  const translations: Record<string, string> = {
    Action: "أكشن",
    Adventure: "مغامرة",
    Comedy: "كوميدي",
    Drama: "دراما",
    Fantasy: "خيال",
    Horror: "رعب",
    Mystery: "غموض",
    Romance: "رومانسي",
    "Sci-Fi": "خيال علمي",
    "Slice of Life": "شريحة من الحياة",
    Sports: "رياضة",
    Supernatural: "خارق للطبيعة",
    Thriller: "إثارة",
    Ecchi: "إيتشي",
    Hentai: "هنتاي",
    "Martial Arts": "فنون قتالية",
    Music: "موسيقى",
    Psychological: "نفسي",
    School: "مدرسة",
    Shounen: "شونن",
    Shoujo: "شوجو",
    Seinen: "سينن",
    Josei: "جوسي",
    Mecha: "ميكا",
    Military: "عسكري",
    Historical: "تاريخي",
    Magic: "سحر",
    Vampire: "مصاصو دماء",
    Demons: "شياطين",
    Game: "ألعاب",
    Harem: "حريم",
    "Super Power": "قوى خارقة",
    Space: "فضاء",
    Cars: "سيارات",
    Samurai: "ساموراي",
    Parody: "محاكاة ساخرة",
    Police: "شرطة",
  };
  return translations[genre] || genre;
}

const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
}> = ({ icon, label, value }) => (
  <div
    className="flex flex-col items-center gap-1.5 rounded-xl p-3 text-center"
    style={{
      background: "oklch(0.11 0.04 290)",
      border: "1px solid oklch(0.22 0.08 292 / 0.6)",
    }}
  >
    <div style={{ color: "oklch(0.65 0.22 295)" }}>{icon}</div>
    <div
      className="text-[10px] font-cairo"
      style={{ color: "oklch(0.58 0.06 285)" }}
    >
      {label}
    </div>
    <div
      className="text-sm font-bold font-cairo"
      style={{ color: "oklch(0.93 0.02 285)" }}
    >
      {value}
    </div>
  </div>
);

const AnimeDetailPage: React.FC<AnimeDetailPageProps> = ({
  animeId,
  initialEpisodeId,
  onBack,
  onOpenPlayer,
}) => {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const {
    data: anime,
    isLoading: animeLoading,
    isError: animeError,
    error: animeErrorObj,
    refetch: refetchAnime,
  } = useFetchAnimeById(animeId);

  const { data: episodes, isLoading: episodesLoading } =
    useFetchAnimeEpisodes(animeId);
  const { data: favorites = [] } = useGetFavorites();
  const { data: watchedEpisodes = [] } = useGetWatchedEpisodes();
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();
  const markWatched = useMarkEpisodeWatched();

  const [imageError, setImageError] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "details" | "episodes" | "watched" | "gallery"
  >("details");
  const [synopsisExpanded, setSynopsisExpanded] = useState(false);
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string | null>(
    initialEpisodeId || null,
  );
  const [showComments, setShowComments] = useState(false);

  const isFavorite = favorites.includes(animeId);
  const isFavoriteLoading = addFavorite.isPending || removeFavorite.isPending;

  const handleFavoriteToggle = useCallback(async () => {
    if (!isAuthenticated) {
      toast.error("يجب تسجيل الدخول لإضافة المفضلة");
      return;
    }
    try {
      if (isFavorite) {
        await removeFavorite.mutateAsync(animeId);
        toast.success("تم إزالة الأنمي من المفضلة");
      } else {
        await addFavorite.mutateAsync(animeId);
        toast.success("تم إضافة الأنمي إلى المفضلة");
      }
    } catch {
      toast.error("حدث خطأ، الرجاء المحاولة مرة أخرى");
    }
  }, [isAuthenticated, isFavorite, animeId, addFavorite, removeFavorite]);

  const handlePlayEpisode = useCallback(
    async (episodeTitle: string, episodeNumber: number, episodeId: string) => {
      setSelectedEpisodeId(episodeId);

      if (isAuthenticated) {
        try {
          await markWatched.mutateAsync({
            animeId,
            episodeId,
            title: episodeTitle || `الحلقة ${episodeNumber}`,
          });
        } catch (error) {
          console.error("Failed to mark episode as watched:", error);
        }
      }

      const mappedUrl = anime
        ? getEpisodeUrl(anime.title, episodeNumber)
        : null;
      const videoUrl = mappedUrl || getSafeFallbackVideoUrl();

      const currentIndex =
        episodes?.findIndex((e) => e.mal_id.toString() === episodeId) ?? -1;
      const hasNextEpisode =
        episodes && currentIndex >= 0 && currentIndex < episodes.length - 1;

      onOpenPlayer({
        videoUrl,
        title: `${anime?.title} - ${episodeTitle || `الحلقة ${episodeNumber}`}`,
        subtitles: [],
        qualityOptions: [],
        animeId,
        episodeId,
        onNextEpisode: hasNextEpisode
          ? () => {
              const nextEpisode = episodes![currentIndex + 1];
              handlePlayEpisode(
                nextEpisode.title,
                currentIndex + 2,
                nextEpisode.mal_id.toString(),
              );
            }
          : undefined,
      });
    },
    [anime, animeId, episodes, isAuthenticated, markWatched, onOpenPlayer],
  );

  // ── Loading state ──────────────────────────────────────────────────────────
  if (animeLoading) {
    return (
      <div className="min-h-screen bg-black" dir="rtl">
        <div className="relative w-full h-64 bg-zinc-900 overflow-hidden">
          <Skeleton className="absolute inset-0 rounded-none" />
        </div>
        <div className="px-4 py-6 space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
        <div className="h-16" />
      </div>
    );
  }

  // ── Error state ────────────────────────────────────────────────────────────
  if (animeError) {
    return (
      <div className="min-h-screen bg-black" dir="rtl">
        <div
          className="flex items-center gap-3 px-4 py-4"
          style={{ borderBottom: "1px solid oklch(0.18 0.06 290 / 0.5)" }}
        >
          <button type="button" onClick={onBack} className="text-white p-1">
            <ArrowRight className="h-6 w-6" />
          </button>
          <span className="text-white font-cairo font-bold text-lg">خطأ</span>
        </div>
        <div className="py-16 text-center space-y-4 px-4">
          <AlertTriangle className="h-16 w-16 text-red-400 mx-auto" />
          <h2 className="text-2xl font-bold font-cairo text-white">
            فشل تحميل الأنمي
          </h2>
          <p className="text-white/60 font-cairo">
            {animeErrorObj instanceof Error
              ? animeErrorObj.message
              : "حدث خطأ أثناء جلب بيانات الأنمي."}
          </p>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => refetchAnime()} className="gap-2 font-cairo">
              <RotateCcw className="h-4 w-4" />
              إعادة المحاولة
            </Button>
            <Button onClick={onBack} variant="outline" className="font-cairo">
              رجوع
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-screen bg-black" dir="rtl">
        <div className="py-16 text-center space-y-4 px-4">
          <p className="text-white/60 text-lg font-cairo">الأنمي غير موجود</p>
          <Button onClick={onBack} className="font-cairo">
            رجوع
          </Button>
        </div>
      </div>
    );
  }

  // ── Derived data ───────────────────────────────────────────────────────────
  const posterUrl = imageError
    ? "/assets/generated/anime-poster-placeholder.dim_300x400.png"
    : anime.images?.jpg?.large_image_url ||
      anime.images?.jpg?.image_url ||
      "/assets/generated/anime-poster-placeholder.dim_300x400.png";

  const totalEpisodes = anime.episodes || 0;
  const episodeNumbers = Array.from({ length: totalEpisodes }, (_, i) => i + 1);
  const arcs = getArcsForAnime(anime.title);
  const groupedEpisodes = groupEpisodesByArc(episodeNumbers, arcs);

  const watchedSet = new Set(
    watchedEpisodes
      .filter((key) => key.startsWith(`${animeId}:`))
      .map((key) => key.split(":")[1]),
  );

  const freeSources = buildFreeSourceLinks(anime.title);

  const tabs = [
    { key: "details" as const, label: "التفاصيل" },
    { key: "episodes" as const, label: "الحلقات" },
    { key: "watched" as const, label: "المشاهدة" },
    { key: "gallery" as const, label: "المعرض" },
  ];

  return (
    <div
      className="min-h-screen text-white"
      style={{ background: "oklch(0.05 0.01 285)" }}
      dir="rtl"
    >
      {/* ── Hero Section ─────────────────────────────────────────────────── */}
      <div className="relative w-full" style={{ minHeight: 280 }}>
        {/* Blurred background */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${posterUrl})`,
            filter: "blur(22px) brightness(0.25) saturate(1.4)",
            transform: "scale(1.12)",
          }}
        />
        {/* Deep gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.12 0.07 290 / 0.3) 0%, transparent 60%)",
          }}
        />

        {/* Back button */}
        <button
          type="button"
          onClick={onBack}
          className="absolute top-4 right-4 z-20 rounded-full p-2.5 text-white transition-all duration-200 hover:scale-110"
          style={{
            background: "oklch(0.08 0.03 285 / 0.8)",
            border: "1px solid oklch(0.25 0.08 290 / 0.5)",
            backdropFilter: "blur(8px)",
          }}
          aria-label="رجوع"
          data-ocid="anime_detail.back_button"
        >
          <ArrowRight className="w-5 h-5" />
        </button>

        {/* Hero content */}
        <div className="relative z-10 flex gap-4 p-4 pt-14">
          {/* Poster with glow */}
          <div className="flex-shrink-0 relative">
            <div
              className="absolute -inset-1 rounded-xl opacity-60"
              style={{
                background:
                  "radial-gradient(circle, oklch(0.55 0.26 298) 0%, transparent 70%)",
                filter: "blur(8px)",
              }}
            />
            <img
              src={posterUrl}
              alt={anime.title}
              className="relative w-28 rounded-xl shadow-2xl"
              style={{
                aspectRatio: "3/4",
                objectFit: "cover",
                border: "2px solid oklch(0.45 0.22 295 / 0.5)",
              }}
              onError={() => setImageError(true)}
            />
          </div>

          {/* Info */}
          <div className="flex-1 flex flex-col gap-1.5 pt-1">
            <h1
              className="text-xl font-bold text-white leading-tight font-cairo"
              style={{ textShadow: "0 2px 8px oklch(0 0 0 / 0.7)" }}
            >
              {anime.title}
            </h1>

            <div
              className="flex items-center gap-2 text-sm flex-wrap"
              style={{ color: "oklch(0.72 0.06 285)" }}
            >
              <span>{getTypeArabic(anime.type)}</span>
              {anime.year && (
                <span style={{ color: "oklch(0.4 0.08 290)" }}>•</span>
              )}
              {anime.year && (
                <span>
                  {getSeasonArabic(anime.season)} {anime.year}
                </span>
              )}
            </div>

            {totalEpisodes > 0 && (
              <div
                className="text-xs font-cairo"
                style={{ color: "oklch(0.65 0.06 285)" }}
              >
                {totalEpisodes} حلقة
              </div>
            )}

            {anime.members && (
              <div className="flex items-center gap-1 text-sm">
                <Heart
                  className="w-3.5 h-3.5 fill-pink-400"
                  style={{ color: "oklch(0.72 0.2 345)" }}
                />
                <span style={{ color: "oklch(0.72 0.2 345)" }}>
                  {formatArabicNumber(anime.members)}
                </span>
              </div>
            )}

            {/* Status badge */}
            {anime.status && (
              <div className="mt-0.5">
                <span
                  className="text-xs px-3 py-1 rounded-full font-bold font-cairo"
                  style={{
                    background: "oklch(0.35 0.16 150 / 0.3)",
                    color: "oklch(0.75 0.2 150)",
                    border: "1px solid oklch(0.5 0.2 150 / 0.4)",
                  }}
                >
                  {getStatusArabic(anime.status)}
                </span>
              </div>
            )}

            {/* Rating badge */}
            {anime.score && (
              <div className="flex items-center gap-2 mt-1">
                <div
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
                  style={{
                    background: "oklch(0.35 0.14 65 / 0.3)",
                    border: "1px solid oklch(0.6 0.2 65 / 0.4)",
                  }}
                >
                  <Star
                    className="w-3.5 h-3.5 fill-yellow-400"
                    style={{ color: "oklch(0.82 0.2 85)" }}
                  />
                  <span
                    className="text-sm font-bold font-cairo"
                    style={{ color: "oklch(0.9 0.15 80)" }}
                  >
                    {anime.score.toFixed(1)}
                  </span>
                </div>
                {anime.scored_by && (
                  <span
                    className="text-xs font-cairo"
                    style={{ color: "oklch(0.55 0.06 285)" }}
                  >
                    {formatArabicNumber(anime.scored_by)} تقييم
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Action buttons row ────────────────────────────────────────────── */}
      <div
        className="flex items-center gap-2.5 px-4 py-3"
        style={{
          background: "oklch(0.07 0.02 285)",
          borderBottom: "1px solid oklch(0.15 0.05 290 / 0.6)",
        }}
        data-ocid="anime_detail.actions_row"
      >
        {/* Play Now */}
        <button
          type="button"
          className="flex-1 flex items-center justify-center gap-2 text-white font-bold py-3 rounded-xl transition-all duration-200 font-cairo hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.52 0.24 25), oklch(0.46 0.28 15))",
            boxShadow: "0 4px 14px oklch(0.5 0.24 25 / 0.4)",
          }}
          onClick={() => setActiveTab("episodes")}
          data-ocid="anime_detail.play_button"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>شاهد الآن</span>
        </button>

        {/* Bookmark / Favorite */}
        <button
          type="button"
          onClick={handleFavoriteToggle}
          disabled={isFavoriteLoading}
          className="p-3 rounded-xl transition-all duration-200 disabled:opacity-50 hover:scale-110 active:scale-95"
          style={
            isFavorite
              ? {
                  background: "oklch(0.45 0.24 25 / 0.25)",
                  border: "1px solid oklch(0.55 0.24 25 / 0.5)",
                  color: "oklch(0.72 0.24 25)",
                  boxShadow: "0 0 10px oklch(0.5 0.24 25 / 0.3)",
                }
              : {
                  background: "oklch(0.1 0.03 285)",
                  border: "1px solid oklch(0.3 0.1 292 / 0.5)",
                  color: "oklch(0.65 0.06 285)",
                }
          }
          aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
          data-ocid="anime_detail.favorite_button"
        >
          <Bookmark className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`} />
        </button>

        {/* Star */}
        <button
          type="button"
          className="p-3 rounded-xl transition-all duration-200 hover:scale-110 active:scale-95"
          style={{
            background: "oklch(0.1 0.03 285)",
            border: "1px solid oklch(0.3 0.1 292 / 0.5)",
            color: "oklch(0.65 0.06 285)",
          }}
          data-ocid="anime_detail.rate_button"
        >
          <Star className="w-5 h-5" />
        </button>

        {/* Comments */}
        <button
          type="button"
          onClick={() => setShowComments(!showComments)}
          className="p-3 rounded-xl transition-all duration-200 hover:scale-110 active:scale-95"
          style={{
            background: showComments
              ? "oklch(0.28 0.16 292 / 0.3)"
              : "oklch(0.1 0.03 285)",
            border: showComments
              ? "1px solid oklch(0.45 0.22 295 / 0.5)"
              : "1px solid oklch(0.3 0.1 292 / 0.5)",
            color: showComments
              ? "oklch(0.75 0.2 300)"
              : "oklch(0.65 0.06 285)",
          }}
          data-ocid="anime_detail.comments_button"
        >
          <MessageSquare className="w-5 h-5" />
        </button>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────── */}
      <div
        className="flex gap-1.5 px-4 py-2.5 overflow-x-auto scrollbar-hide"
        style={{
          background: "oklch(0.07 0.02 285)",
          borderBottom: "1px solid oklch(0.15 0.05 290 / 0.6)",
        }}
      >
        {tabs.map((tab) => (
          <button
            type="button"
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 font-cairo"
            style={
              activeTab === tab.key
                ? {
                    background:
                      "linear-gradient(135deg, oklch(0.35 0.18 292), oklch(0.5 0.24 298))",
                    color: "white",
                    boxShadow: "0 2px 10px oklch(0.55 0.26 298 / 0.4)",
                  }
                : {
                    background: "oklch(0.1 0.03 285)",
                    color: "oklch(0.55 0.06 285)",
                    border: "1px solid oklch(0.18 0.06 290 / 0.4)",
                  }
            }
            data-ocid={`anime_detail.tab.${tab.key}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab Content ──────────────────────────────────────────────────── */}
      <div className="px-4 pb-32">
        {/* ===== DETAILS TAB ===== */}
        {activeTab === "details" && (
          <div className="space-y-5 pt-4">
            {/* Stats Grid */}
            {(anime.type ||
              totalEpisodes > 0 ||
              anime.rating ||
              anime.duration) && (
              <div className="grid grid-cols-4 gap-2">
                {anime.type && (
                  <StatCard
                    icon={<Tv className="w-4 h-4" />}
                    label="النوع"
                    value={getTypeArabic(anime.type)}
                  />
                )}
                {totalEpisodes > 0 && (
                  <StatCard
                    icon={<Film className="w-4 h-4" />}
                    label="الحلقات"
                    value={String(totalEpisodes)}
                  />
                )}
                {anime.year && (
                  <StatCard
                    icon={<Calendar className="w-4 h-4" />}
                    label="السنة"
                    value={String(anime.year)}
                  />
                )}
                {anime.duration && (
                  <StatCard
                    icon={<Clock className="w-4 h-4" />}
                    label="المدة"
                    value={anime.duration.replace(" per ep", "")}
                  />
                )}
              </div>
            )}

            {/* Title */}
            <div
              className="rounded-xl p-4"
              style={{
                background: "oklch(0.08 0.025 285)",
                border: "1px solid oklch(0.18 0.06 290 / 0.5)",
              }}
            >
              <h3
                className="text-xs font-cairo mb-1 uppercase tracking-wider"
                style={{ color: "oklch(0.55 0.15 295)" }}
              >
                عنوان
              </h3>
              <p className="text-white text-sm text-right font-cairo">
                {anime.title}
              </p>
              {anime.title_japanese && (
                <p
                  className="text-xs mt-1 text-right"
                  style={{ color: "oklch(0.58 0.06 285)" }}
                >
                  {anime.title_japanese}
                </p>
              )}
              {anime.title_english && (
                <p
                  className="text-xs mt-1 text-right font-cairo"
                  style={{ color: "oklch(0.58 0.06 285)" }}
                >
                  {anime.title_english}
                </p>
              )}
            </div>

            {/* Synopsis */}
            {anime.synopsis && (
              <div
                className="rounded-xl p-4"
                style={{
                  background: "oklch(0.08 0.02 285)",
                  border: "1px solid oklch(0.18 0.06 290 / 0.5)",
                }}
              >
                <h3
                  className="text-xs font-cairo mb-3 uppercase tracking-wider"
                  style={{ color: "oklch(0.55 0.15 295)" }}
                >
                  القصة
                </h3>
                <p
                  className={`text-sm text-right leading-loose font-cairo ${
                    !synopsisExpanded ? "line-clamp-4" : ""
                  }`}
                  style={{
                    color: "oklch(0.75 0.04 285)",
                    lineHeight: "1.9",
                  }}
                  dir="rtl"
                >
                  {anime.synopsis}
                </p>
                <button
                  type="button"
                  onClick={() => setSynopsisExpanded(!synopsisExpanded)}
                  className="flex items-center gap-1.5 text-sm mt-3 mr-auto font-cairo transition-colors duration-200"
                  style={{ color: "oklch(0.65 0.22 295)" }}
                  data-ocid="anime_detail.synopsis_toggle"
                >
                  {synopsisExpanded ? (
                    <>
                      <span>عرض أقل</span>
                      <ChevronUp className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>اقرأ المزيد</span>
                      <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Genres */}
            {anime.genres && anime.genres.length > 0 && (
              <div>
                <h3
                  className="text-xs font-cairo mb-3 uppercase tracking-wider px-1"
                  style={{ color: "oklch(0.55 0.15 295)" }}
                >
                  التصنيفات
                </h3>
                <div className="flex flex-wrap gap-2 justify-end">
                  {anime.genres.map((g) => (
                    <span
                      key={g.mal_id}
                      className="text-xs px-3.5 py-1.5 rounded-full font-cairo font-semibold transition-all duration-200 cursor-default hover:scale-105"
                      style={{
                        background: "oklch(0.22 0.1 290 / 0.5)",
                        color: "oklch(0.78 0.18 300)",
                        border: "1px solid oklch(0.4 0.18 295 / 0.4)",
                      }}
                    >
                      {translateGenre(g.name)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Studios */}
            {anime.studios && anime.studios.length > 0 && (
              <div>
                <h3
                  className="text-xs font-cairo mb-3 uppercase tracking-wider px-1"
                  style={{ color: "oklch(0.55 0.15 295)" }}
                >
                  الاستوديوهات
                </h3>
                <div className="flex flex-wrap gap-2 justify-end">
                  {anime.studios.map((s) => (
                    <span
                      key={s.name}
                      className="text-sm px-4 py-2 rounded-xl font-cairo"
                      style={{
                        background: "oklch(0.1 0.03 285)",
                        border: "1px solid oklch(0.22 0.07 290 / 0.6)",
                        color: "oklch(0.78 0.04 285)",
                      }}
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* External Sources */}
            {freeSources.length > 0 && (
              <div>
                <h3
                  className="text-xs font-cairo mb-3 uppercase tracking-wider px-1"
                  style={{ color: "oklch(0.55 0.15 295)" }}
                >
                  مصادر خارجية
                </h3>
                <div className="flex flex-col gap-2">
                  {freeSources.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 hover:scale-[1.01]"
                      style={{
                        background: "oklch(0.1 0.03 285)",
                        border: "1px solid oklch(0.22 0.08 292 / 0.5)",
                        color: "oklch(0.72 0.18 300)",
                      }}
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span className="text-sm font-cairo">{src.name}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== EPISODES TAB ===== */}
        {activeTab === "episodes" && (
          <div className="pt-3">
            {episodesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton
                    key={i}
                    className="h-20 w-full bg-zinc-800 rounded-xl"
                  />
                ))}
              </div>
            ) : totalEpisodes === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div
                  className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                  style={{
                    background: "oklch(0.1 0.03 285)",
                    border: "1px solid oklch(0.22 0.08 290 / 0.5)",
                  }}
                >
                  <Film
                    className="w-7 h-7"
                    style={{ color: "oklch(0.45 0.1 285)" }}
                  />
                </div>
                <p
                  className="font-cairo text-sm"
                  style={{ color: "oklch(0.5 0.06 285)" }}
                >
                  لا توجد حلقات متاحة
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {groupedEpisodes.map(({ arc, episodes: arcEps }) => (
                  <div key={arc.nameEn}>
                    {/* Arc Header */}
                    <div
                      className="flex items-center gap-3 rounded-xl px-4 py-3 mb-2 mt-3"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.14 0.06 290), oklch(0.12 0.04 290))",
                        border: "1px solid oklch(0.28 0.12 292 / 0.5)",
                      }}
                    >
                      <div
                        className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: "oklch(0.35 0.18 292 / 0.5)" }}
                      >
                        <BookOpen
                          className="w-3.5 h-3.5"
                          style={{ color: "oklch(0.72 0.2 300)" }}
                        />
                      </div>
                      <span
                        className="text-white font-bold text-sm font-cairo"
                        style={{ textShadow: "0 1px 4px oklch(0 0 0 / 0.5)" }}
                      >
                        {arc.nameEn}
                      </span>
                      <span
                        className="mr-auto text-xs font-cairo px-2 py-0.5 rounded-full"
                        style={{
                          background: "oklch(0.25 0.1 292 / 0.5)",
                          color: "oklch(0.65 0.15 298)",
                        }}
                      >
                        {arcEps.length} حلقة
                      </span>
                    </div>

                    {/* Episodes in this arc */}
                    {arcEps.map((epNum) => (
                      <EpisodeRow
                        key={epNum}
                        episodeNumber={epNum}
                        thumbnailUrl={posterUrl}
                        duration={getEpisodeDuration(epNum)}
                        isWatched={watchedSet.has(epNum.toString())}
                        onPlay={() => {
                          const epId = epNum.toString();
                          handlePlayEpisode(`الحلقة ${epNum}`, epNum, epId);
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== WATCHED TAB ===== */}
        {activeTab === "watched" && (
          <div className="pt-3">
            {!isAuthenticated ? (
              <div className="text-center py-16 space-y-3">
                <p
                  className="font-cairo text-sm"
                  style={{ color: "oklch(0.5 0.06 285)" }}
                >
                  يجب تسجيل الدخول لعرض سجل المشاهدة
                </p>
              </div>
            ) : watchedSet.size === 0 ? (
              <div className="text-center py-16 space-y-3">
                <p
                  className="font-cairo text-sm"
                  style={{ color: "oklch(0.5 0.06 285)" }}
                >
                  لم تشاهد أي حلقة بعد
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {Array.from(watchedSet)
                  .map(Number)
                  .sort((a, b) => a - b)
                  .map((epNum) => (
                    <div
                      key={epNum}
                      className="flex items-center justify-between rounded-xl px-4 py-3"
                      style={{
                        background: "oklch(0.09 0.025 285)",
                        border: "1px solid oklch(0.18 0.06 290 / 0.5)",
                      }}
                    >
                      <span
                        className="text-sm font-cairo"
                        style={{ color: "oklch(0.72 0.18 150)" }}
                      >
                        ✓ مشاهدة
                      </span>
                      <span className="text-white text-sm font-bold font-cairo">
                        الحلقة {epNum.toString().padStart(4, "0")}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* ===== GALLERY TAB ===== */}
        {activeTab === "gallery" && (
          <div className="pt-3">
            <div className="grid grid-cols-2 gap-3">
              <img
                src={posterUrl}
                alt={anime.title}
                className="w-full rounded-xl object-cover"
                style={{
                  aspectRatio: "3/4",
                  border: "1px solid oklch(0.22 0.08 290 / 0.5)",
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Comments Panel ────────────────────────────────────────────────── */}
      {showComments && selectedEpisodeId && (
        <div className="fixed inset-0 z-50 bg-black/80 flex flex-col justify-end">
          <div
            className="rounded-t-2xl max-h-[70vh] overflow-y-auto"
            style={{ background: "oklch(0.09 0.03 285)" }}
          >
            <div
              className="flex items-center justify-between px-4 py-3"
              style={{ borderBottom: "1px solid oklch(0.18 0.06 290 / 0.6)" }}
            >
              <button
                type="button"
                onClick={() => setShowComments(false)}
                className="transition-colors"
                style={{ color: "oklch(0.55 0.06 285)" }}
                data-ocid="anime_detail.comments_close_button"
              >
                ✕
              </button>
              <span className="text-white font-bold font-cairo">
                تعليقات الحلقة {selectedEpisodeId}
              </span>
            </div>
            <EpisodeCommentsPanel
              animeId={animeId}
              episodeId={selectedEpisodeId}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AnimeDetailPage;

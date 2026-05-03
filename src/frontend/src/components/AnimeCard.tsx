import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  Film,
  Heart,
  Play,
  Star,
  TrendingUp,
} from "lucide-react";
import { memo, useCallback, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  getContentWarning,
  useAddFavorite,
  useGetFavorites,
  useRemoveFavorite,
} from "../hooks/useQueries";
import type { AnimeData } from "../hooks/useQueries";
import { useSensitiveContentPreference } from "../hooks/useSensitiveContentPreference";
import AnimeStatusBadge from "./AnimeStatusBadge";

interface AnimeCardProps {
  anime: AnimeData;
  onNavigateToDetail: (animeId: string) => void;
  showTrending?: boolean;
}

const AnimeCard = memo(function AnimeCard({
  anime,
  onNavigateToDetail,
  showTrending = false,
}: AnimeCardProps) {
  const { identity } = useInternetIdentity();
  const { data: favorites = [] } = useGetFavorites();
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();
  const { showSensitiveWarnings } = useSensitiveContentPreference();
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const isAuthenticated = !!identity;
  const isFavorite = favorites.includes(anime.mal_id.toString());
  const contentWarning = getContentWarning(anime);
  const showWarning = showSensitiveWarnings && contentWarning !== "none";
  const isMovie = anime.type?.toLowerCase() === "movie";

  const handleFavoriteToggle = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!isAuthenticated) {
        toast.error("يجب تسجيل الدخول لإضافة المفضلة");
        return;
      }
      try {
        if (isFavorite) {
          await removeFavorite.mutateAsync(anime.mal_id.toString());
          toast.success("تم إزالة الأنمي من المفضلة");
        } else {
          await addFavorite.mutateAsync(anime.mal_id.toString());
          toast.success("تم إضافة الأنمي إلى المفضلة");
        }
      } catch {
        toast.error("حدث خطأ، الرجاء المحاولة مرة أخرى");
      }
    },
    [isAuthenticated, isFavorite, anime.mal_id, addFavorite, removeFavorite],
  );

  const handleCardClick = useCallback(() => {
    onNavigateToDetail(anime.mal_id.toString());
  }, [anime.mal_id, onNavigateToDetail]);

  return (
    <button
      type="button"
      className="group overflow-hidden cursor-pointer rounded-xl w-full text-right"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.09 0.03 285), oklch(0.13 0.06 290))",
        border: "1px solid oklch(0.22 0.08 290 / 0.6)",
        boxShadow: "0 2px 10px #0006",
        transition:
          "transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease",
      }}
      onClick={handleCardClick}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLButtonElement;
        el.style.transform = "translateY(-4px) scale(1.03)";
        el.style.borderColor = "oklch(0.5 0.24 296 / 0.6)";
        el.style.boxShadow =
          "0 0 16px oklch(0.5 0.24 296 / 0.35), 0 4px 20px #0008";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLButtonElement;
        el.style.transform = "translateY(0) scale(1)";
        el.style.borderColor = "oklch(0.22 0.08 290 / 0.6)";
        el.style.boxShadow = "0 2px 10px #0006";
      }}
      data-ocid={`anime_card.button.${anime.mal_id}`}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-t-xl bg-muted">
        {/* Purple-tinted skeleton shimmer while loading */}
        {!imageLoaded && <div className="absolute inset-0 shimmer" />}

        <img
          src={
            imageError
              ? "/assets/generated/anime-poster-placeholder.dim_300x400.png"
              : anime.images.jpg.large_image_url || anime.images.jpg.image_url
          }
          alt={anime.title}
          className={`w-full h-full object-cover transition-all duration-500 ${
            imageLoaded ? "opacity-100 group-hover:scale-105" : "opacity-0"
          }`}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          onError={() => {
            setImageError(true);
            setImageLoaded(true);
          }}
        />

        {/* Dark hover overlay with watch button */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-center">
            <div
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-cairo font-bold text-white"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.38 0.2 293), oklch(0.55 0.26 298))",
                boxShadow: "0 0 12px oklch(0.5 0.24 296 / 0.5)",
              }}
            >
              <Play className="h-3 w-3 fill-white" />
              <span>مشاهدة</span>
            </div>
          </div>
        </div>

        {/* Favorite button */}
        <Button
          size="icon"
          variant="secondary"
          className="absolute top-2 left-2 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg hover:scale-110 active:scale-95"
          style={{
            background: isFavorite
              ? "oklch(0.5 0.24 296 / 0.9)"
              : "oklch(0.08 0.02 285 / 0.85)",
            backdropFilter: "blur(8px)",
            border: "1px solid oklch(0.4 0.2 293 / 0.5)",
          }}
          onClick={handleFavoriteToggle}
          disabled={addFavorite.isPending || removeFavorite.isPending}
        >
          <Heart
            className={`h-3.5 w-3.5 transition-all ${isFavorite ? "fill-white text-white" : "text-white/70"}`}
          />
        </Button>

        {/* Score badge */}
        {anime.score && (
          <div
            className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded shadow-lg"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.55 0.2 80), oklch(0.68 0.22 88))",
            }}
          >
            <Star className="h-2.5 w-2.5 fill-black text-black" />
            <span className="text-xs font-bold text-black">{anime.score}</span>
          </div>
        )}

        {/* Bottom badges */}
        <div className="absolute bottom-2 right-2 flex flex-col gap-1 items-end">
          {anime.status && <AnimeStatusBadge status={anime.status} size="sm" />}
          {showTrending && (
            <div
              className="flex items-center gap-1 px-1.5 py-0.5 rounded text-white text-[10px] font-bold"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.45 0.22 25), oklch(0.58 0.26 35))",
              }}
            >
              <TrendingUp className="h-2.5 w-2.5" />
            </div>
          )}
          {isMovie && (
            <div
              className="flex items-center gap-1 px-1.5 py-0.5 rounded text-white text-[10px] font-bold"
              style={{
                background: "oklch(0.18 0.06 285 / 0.85)",
                backdropFilter: "blur(4px)",
                border: "1px solid oklch(0.35 0.14 290 / 0.4)",
              }}
            >
              <Film className="h-2.5 w-2.5" />
            </div>
          )}
          {showWarning && (
            <Badge
              variant="destructive"
              className="text-xs gap-1 py-0.5 px-1.5 h-auto"
            >
              <AlertTriangle className="h-2.5 w-2.5" />
            </Badge>
          )}
        </div>
      </div>

      <div className="p-2.5">
        <h3 className="font-semibold text-sm line-clamp-2 leading-snug mb-1.5 font-cairo text-white/90">
          {anime.title}
        </h3>
        {anime.genres && anime.genres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {anime.genres.slice(0, 2).map((genre) => (
              <span
                key={genre.mal_id}
                className="text-[10px] px-1.5 py-0.5 rounded-md font-cairo"
                style={{
                  background: "oklch(0.35 0.18 295 / 0.3)",
                  color: "oklch(0.75 0.2 300)",
                  border: "1px solid oklch(0.45 0.22 295 / 0.35)",
                }}
              >
                {genre.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </button>
  );
});

export default AnimeCard;

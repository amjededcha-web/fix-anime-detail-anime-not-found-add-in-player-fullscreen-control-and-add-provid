import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, Film, Play, Star } from "lucide-react";
import { useState } from "react";
import { getContentWarning } from "../hooks/useQueries";
import type { AnimeData } from "../hooks/useQueries";
import AnimeStatusBadge from "./AnimeStatusBadge";

interface AnimeListItemProps {
  anime: AnimeData;
  onNavigateToDetail: (animeId: string) => void;
}

export default function AnimeListItem({
  anime,
  onNavigateToDetail,
}: AnimeListItemProps) {
  const [imageError, setImageError] = useState(false);
  const contentWarning = getContentWarning(anime);
  const showWarning = contentWarning !== "none";
  const isMovie = anime.type?.toLowerCase() === "movie";

  return (
    <Card
      className="hover:shadow-lg transition-all cursor-pointer hover:scale-[1.02] overflow-hidden"
      onClick={() => onNavigateToDetail(anime.mal_id.toString())}
    >
      <CardContent className="p-3">
        <div className="flex gap-3 items-center">
          <div className="relative flex-shrink-0">
            <img
              src={
                imageError
                  ? "/assets/generated/anime-poster-placeholder.dim_300x400.png"
                  : anime.images.jpg.image_url
              }
              alt={anime.title}
              className="w-16 h-24 object-cover rounded-md"
              onError={() => setImageError(true)}
            />
            {showWarning && (
              <div className="absolute top-1 right-1 bg-amber-500/90 backdrop-blur-sm px-1.5 py-0.5 rounded-full">
                <span className="text-[10px] font-bold text-white">+18</span>
              </div>
            )}
            {isMovie && (
              <div className="absolute bottom-1 right-1 bg-anime-accent/90 backdrop-blur-sm px-1.5 py-0.5 rounded-full">
                <Film className="h-3 w-3 text-white" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <h3 className="font-bold text-sm line-clamp-2 leading-tight">
              {anime.title}
            </h3>

            <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
              {anime.score && (
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">
                    {anime.score.toFixed(1)}
                  </span>
                </div>
              )}
              <span>•</span>
              <span>{anime.type || "TV"}</span>
              {anime.episodes && (
                <>
                  <span>•</span>
                  <span>{anime.episodes} حلقة</span>
                </>
              )}
            </div>

            {/* Status badge */}
            {anime.status && (
              <div className="mt-1">
                <AnimeStatusBadge status={anime.status} size="sm" />
              </div>
            )}

            <div className="flex flex-wrap gap-1">
              {anime.genres.slice(0, 2).map((genre) => (
                <Badge
                  key={genre.mal_id}
                  variant="secondary"
                  className="text-[10px] px-1.5 py-0"
                >
                  {translateGenre(genre.name)}
                </Badge>
              ))}
            </div>
          </div>

          <Play className="h-5 w-5 text-anime-primary flex-shrink-0" />
        </div>
      </CardContent>
    </Card>
  );
}

function translateGenre(genre: string): string {
  const translations: Record<string, string> = {
    Action: "أكشن",
    Adventure: "مغامرة",
    Comedy: "كوميديا",
    Drama: "دراما",
    Fantasy: "خيال",
    Horror: "رعب",
    Mystery: "غموض",
    Romance: "رومانس",
    "Sci-Fi": "خيال علمي",
    "Slice of Life": "شريحة من الحياة",
    Sports: "رياضة",
    Supernatural: "خارق للطبيعة",
    Thriller: "إثارة",
    Psychological: "نفسي",
    Seinen: "سينين",
    Shounen: "شونين",
    Shoujo: "شوجو",
    Josei: "جوسي",
    Mecha: "ميكا",
    Music: "موسيقى",
    School: "مدرسي",
    Military: "عسكري",
    Historical: "تاريخي",
    Ecchi: "إيتشي",
    Hentai: "هنتاي",
  };
  return translations[genre] || genre;
}

import { Heart } from "lucide-react";
import type React from "react";
import type { AnimeCharacter } from "../types/backendTypes";

interface CharacterCardProps {
  character: AnimeCharacter;
  isFavorite?: boolean;
  onToggleFavorite?: (characterId: string) => void;
  onNavigateToDetail?: (characterId: string) => void;
  onClick?: () => void;
  style?: React.CSSProperties;
  /** When true, shows likes count in the popular characters style */
  popularMode?: boolean;
  likesFormatted?: string;
}

export default function CharacterCard({
  character,
  isFavorite = false,
  onToggleFavorite,
  onNavigateToDetail,
  onClick,
  style,
  popularMode = false,
  likesFormatted,
}: CharacterCardProps) {
  const handleCardClick = () => {
    if (onClick) {
      onClick();
    } else {
      onNavigateToDetail?.(character.id);
    }
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite?.(character.id);
  };

  if (popularMode) {
    return (
      <button
        type="button"
        className="cursor-pointer active:scale-95 transition-transform duration-150 w-full text-left"
        style={style}
        onClick={handleCardClick}
      >
        {/* Dark rounded rectangle card matching reference */}
        <div
          className="w-full rounded-2xl flex flex-col items-start overflow-hidden shadow-lg"
          style={{ backgroundColor: "#2a0d0d" }}
        >
          {/* Circular image area with padding */}
          <div className="w-full flex justify-center pt-3 pb-2 px-3">
            <div
              className="rounded-full overflow-hidden flex-shrink-0 w-full"
              style={{
                aspectRatio: "1 / 1",
                border: "2px solid #4a1a1a",
              }}
            >
              <img
                src={
                  character.imageUrl ||
                  "/assets/generated/anime-placeholder.dim_300x400.png"
                }
                alt={character.nameAr || character.nameEn}
                className="w-full h-full object-cover object-top"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "/assets/generated/anime-placeholder.dim_300x400.png";
                }}
              />
            </div>
          </div>

          {/* Name */}
          <div className="w-full px-2 pb-1">
            <p
              className="text-white font-bold text-xs text-left leading-tight truncate w-full"
              dir="ltr"
            >
              {character.nameEn || character.nameAr}
            </p>
          </div>

          {/* Likes */}
          <div className="w-full flex items-center gap-1 px-2 pb-3" dir="ltr">
            <Heart
              size={13}
              className="fill-red-500 text-red-500 flex-shrink-0"
            />
            <span className="text-white text-xs font-medium">
              {likesFormatted || "0"}
            </span>
          </div>
        </div>
      </button>
    );
  }

  // Default card style (used in AllCharactersPage, FavoriteCharactersPage, etc.)
  const roleColor =
    character.role === "Main"
      ? "bg-accent/20 text-accent border-accent/30"
      : character.role === "Supporting"
        ? "bg-primary/20 text-muted-foreground border-primary/30"
        : "bg-muted text-muted-foreground border-border";

  return (
    <button
      type="button"
      className="group relative cursor-pointer rounded-xl overflow-hidden transition-all duration-300 hover:scale-[1.03] hover-purple-glow w-full text-left"
      style={style}
      onClick={handleCardClick}
    >
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        <img
          src={
            character.imageUrl ||
            "/assets/generated/anime-placeholder.dim_300x400.png"
          }
          alt={character.nameAr || character.nameEn}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "/assets/generated/anime-placeholder.dim_300x400.png";
          }}
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        {/* Role badge */}
        <div className="absolute top-2 right-2">
          <span
            className={`text-xs px-2 py-0.5 rounded-full border font-medium ${roleColor}`}
          >
            {character.role === "Main"
              ? "رئيسي"
              : character.role === "Supporting"
                ? "ثانوي"
                : character.role}
          </span>
        </div>

        {/* Favorite button */}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={handleFavoriteClick}
            className={`absolute top-2 left-2 p-1.5 rounded-full backdrop-blur-sm transition-all duration-200 ${
              isFavorite
                ? "bg-accent/80 text-white purple-glow-sm"
                : "bg-black/50 text-white/70 hover:bg-accent/60 hover:text-white opacity-0 group-hover:opacity-100"
            }`}
          >
            <Heart size={14} className={isFavorite ? "fill-white" : ""} />
          </button>
        )}
      </div>

      {/* Info */}
      <div className="p-2 bg-card border-t border-border/50">
        <h3 className="text-xs font-semibold text-foreground line-clamp-1">
          {character.nameAr || character.nameEn}
        </h3>
        {character.nameAr && character.nameEn && (
          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
            {character.nameEn}
          </p>
        )}
      </div>
    </button>
  );
}

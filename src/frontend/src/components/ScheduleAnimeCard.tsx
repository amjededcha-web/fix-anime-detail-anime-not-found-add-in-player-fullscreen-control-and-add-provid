import { Clock, Star, Tv } from "lucide-react";
import React from "react";

interface ScheduleAnimeCardProps {
  title: string;
  posterUrl?: string;
  airTime?: string;
  episodeCount?: number;
  score?: number;
  type?: string;
  studio?: string;
  onClick?: () => void;
}

export default function ScheduleAnimeCard({
  title,
  posterUrl,
  airTime,
  episodeCount,
  score,
  type,
  studio,
  onClick,
}: ScheduleAnimeCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex gap-3 p-3 rounded-xl glass-card hover:border-primary/30 transition-all duration-200 active:scale-[0.98] text-right"
      dir="rtl"
    >
      {/* Poster */}
      <div className="w-14 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "/assets/generated/anime-poster-placeholder.dim_300x400.png";
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Tv className="w-6 h-6 text-muted-foreground" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-foreground line-clamp-2 mb-1.5 font-cairo leading-snug">
          {title}
        </h4>

        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {airTime && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>{airTime}</span>
            </div>
          )}

          {episodeCount !== undefined && episodeCount > 0 && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Tv className="w-3 h-3" />
              <span>{episodeCount} حلقة</span>
            </div>
          )}

          {score !== undefined && score > 0 && (
            <div
              className="flex items-center gap-1 text-xs"
              style={{ color: "oklch(0.85 0.14 75)" }}
            >
              <Star className="w-3 h-3 fill-current" />
              <span>{score.toFixed(1)}</span>
            </div>
          )}
        </div>

        {(type || studio) && (
          <div className="flex gap-2 mt-1.5">
            {type && (
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  background: "oklch(0.75 0.14 75 / 0.15)",
                  color: "oklch(0.85 0.14 75)",
                  border: "1px solid oklch(0.75 0.14 75 / 0.2)",
                }}
              >
                {type}
              </span>
            )}
            {studio && (
              <span className="text-xs text-muted-foreground truncate">
                {studio}
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}

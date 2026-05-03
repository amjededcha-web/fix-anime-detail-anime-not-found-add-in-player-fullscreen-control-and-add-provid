import { Play } from "lucide-react";
import type React from "react";

interface EpisodeRowProps {
  episodeNumber: number;
  title?: string;
  thumbnailUrl?: string;
  duration?: string;
  onPlay?: () => void;
  isWatched?: boolean;
}

function padEpisodeNumber(num: number): string {
  return num.toString().padStart(4, "0");
}

const EpisodeRow: React.FC<EpisodeRowProps> = ({
  episodeNumber,
  thumbnailUrl,
  duration = "21:05",
  onPlay,
  isWatched = false,
}) => {
  return (
    <button
      type="button"
      className="group w-full flex items-center gap-3 rounded-xl mb-2 overflow-hidden cursor-pointer transition-all duration-200 text-right hover:-translate-y-0.5"
      style={{
        background: "oklch(0.09 0.025 285)",
        border: "1px solid oklch(0.18 0.06 290)",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background =
          "oklch(0.13 0.05 290)";
        (e.currentTarget as HTMLButtonElement).style.borderColor =
          "oklch(0.45 0.22 295 / 0.5)";
        (e.currentTarget as HTMLButtonElement).style.boxShadow =
          "0 0 12px oklch(0.62 0.3 300 / 0.15)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background =
          "oklch(0.09 0.025 285)";
        (e.currentTarget as HTMLButtonElement).style.borderColor =
          "oklch(0.18 0.06 290)";
        (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
      }}
      onClick={onPlay}
      dir="rtl"
      data-ocid={`episode.row.${episodeNumber}`}
    >
      {/* Thumbnail */}
      <div className="relative flex-shrink-0 w-28 h-20">
        <img
          src={
            thumbnailUrl ||
            "/assets/generated/anime-poster-placeholder.dim_300x400.png"
          }
          alt={`الحلقة ${episodeNumber}`}
          className="w-full h-full object-cover rounded-r-xl"
        />
        {/* Overlay gradient on thumbnail */}
        <div className="absolute inset-0 bg-gradient-to-l from-transparent to-black/30 rounded-r-xl" />

        {/* Duration badge */}
        <div
          className="absolute bottom-1.5 left-1.5 text-white text-[10px] px-2 py-0.5 rounded-full font-mono"
          style={{
            background: "oklch(0.05 0.01 285 / 0.9)",
            border: "1px solid oklch(0.25 0.08 290 / 0.5)",
          }}
        >
          {duration}
        </div>

        {/* Watched indicator */}
        {isWatched && (
          <div
            className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center"
            style={{ background: "oklch(0.55 0.18 150)" }}
          >
            <span className="text-white text-[8px] font-bold">✓</span>
          </div>
        )}
      </div>

      {/* Episode info */}
      <div className="flex-1 flex flex-col gap-1.5 pr-1">
        {/* Episode number badge */}
        <div className="flex items-center gap-2">
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-md font-mono"
            style={{
              background: "oklch(0.28 0.16 292)",
              color: "oklch(0.85 0.15 300)",
              border: "1px solid oklch(0.4 0.2 295 / 0.4)",
            }}
          >
            EP
          </span>
          <span
            className="text-white text-base font-bold font-cairo"
            style={{ textShadow: "0 1px 3px oklch(0 0 0 / 0.5)" }}
          >
            {padEpisodeNumber(episodeNumber)}
          </span>
        </div>
        <span
          className="text-xs font-cairo"
          style={{ color: "oklch(0.65 0.06 285)" }}
        >
          الحلقة {episodeNumber}
        </span>
      </div>

      {/* Play button */}
      <div className="flex-shrink-0 ml-3 mr-2">
        <div
          className="flex items-center gap-1.5 text-white text-xs font-bold px-3.5 py-2 rounded-full transition-all duration-200 group-hover:scale-105"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.5 0.23 25), oklch(0.45 0.27 15))",
            boxShadow: "0 2px 8px oklch(0.5 0.23 25 / 0.4)",
          }}
        >
          <Play className="w-3 h-3 fill-white" />
          <span className="font-cairo">شغّل</span>
        </div>
      </div>
    </button>
  );
};

export default EpisodeRow;

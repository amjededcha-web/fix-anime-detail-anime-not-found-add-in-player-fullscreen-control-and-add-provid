import { useNavigate } from "@tanstack/react-router";
import { Calendar, Play, Subtitles } from "lucide-react";
import type { HomeEpisodeInfo } from "../hooks/useHomeLatestEpisodes";

interface NewEpisodesListProps {
  episodes: HomeEpisodeInfo[];
  isLoading?: boolean;
}

export default function NewEpisodesList({
  episodes,
  isLoading,
}: NewEpisodesListProps) {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-xl shimmer"
            style={{
              height: "72px",
              border: "1px solid oklch(0.25 0.1 290 / 0.3)",
            }}
          />
        ))}
      </div>
    );
  }

  if (episodes.length === 0) {
    return (
      <div
        className="text-center py-10 rounded-2xl"
        data-ocid="new_episodes.empty_state"
        style={{
          background: "oklch(0.1 0.04 290 / 0.4)",
          border: "1px solid oklch(0.3 0.12 292 / 0.3)",
        }}
      >
        <div
          className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center"
          style={{ background: "oklch(0.18 0.1 292 / 0.5)" }}
        >
          <Play className="w-6 h-6 text-purple-400/60" />
        </div>
        <p className="text-white/50 font-cairo text-sm">لا توجد حلقات جديدة</p>
        <p className="text-white/30 text-xs mt-2 font-cairo">
          أضف أنمي إلى المفضلة لمتابعة الحلقات الجديدة
        </p>
      </div>
    );
  }

  const formatDate = (timestamp?: bigint) => {
    if (!timestamp) return null;
    try {
      const date = new Date(Number(timestamp) / 1000000);
      return date.toLocaleDateString("ar-SA", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return null;
    }
  };

  const getTranslationLabel = (status?: string) => {
    if (!status) return null;
    const statusMap: Record<string, string> = {
      subbed: "مترجم",
      dubbed: "مدبلج",
      raw: "خام",
      pending: "قيد الترجمة",
    };
    return statusMap[status.toLowerCase()] || status;
  };

  return (
    <div className="space-y-2.5">
      {episodes.map((episode, idx) => (
        <button
          type="button"
          key={episode.animeId}
          data-ocid={`new_episodes.item.${idx + 1}`}
          onClick={() => {
            navigate({
              to: "/anime/$animeId",
              params: { animeId: episode.animeId },
              search: episode.latestEpisode
                ? { episode: episode.latestEpisode }
                : undefined,
            });
          }}
          className="w-full text-right transition-all duration-300 active:scale-[0.98] group"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.14 0.07 290 / 0.8), oklch(0.1 0.04 285 / 0.6))",
            border: "1px solid oklch(0.3 0.12 292 / 0.35)",
            borderRadius: "14px",
            padding: "14px 16px",
            transition: "border-color 0.2s ease, box-shadow 0.2s ease",
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLButtonElement;
            el.style.borderColor = "oklch(0.5 0.24 296 / 0.5)";
            el.style.boxShadow = "0 0 16px oklch(0.5 0.24 296 / 0.2)";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLButtonElement;
            el.style.borderColor = "oklch(0.3 0.12 292 / 0.35)";
            el.style.boxShadow = "none";
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-white mb-2 truncate font-cairo text-sm">
                {episode.animeTitle}
              </h3>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                {episode.latestEpisode && (
                  <div
                    className="flex items-center gap-1.5 px-2 py-0.5 rounded-full"
                    style={{
                      background: "oklch(0.38 0.2 293 / 0.4)",
                      color: "oklch(0.75 0.22 298)",
                    }}
                  >
                    <Play className="w-3 h-3" />
                    <span className="font-cairo">
                      الحلقة {episode.latestEpisode}
                    </span>
                  </div>
                )}

                {formatDate(episode.releaseDate) && (
                  <div className="flex items-center gap-1.5 text-white/45">
                    <Calendar className="w-3.5 h-3.5 text-purple-400/60" />
                    <span className="font-cairo">
                      {formatDate(episode.releaseDate)}
                    </span>
                  </div>
                )}

                {getTranslationLabel(episode.translationStatus) && (
                  <div className="flex items-center gap-1.5 text-white/45">
                    <Subtitles className="w-3.5 h-3.5 text-purple-400/60" />
                    <span className="font-cairo">
                      {getTranslationLabel(episode.translationStatus)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-all duration-300 group-hover:scale-110"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.38 0.2 293), oklch(0.55 0.26 298))",
                boxShadow: "0 0 10px oklch(0.5 0.24 296 / 0.4)",
              }}
            >
              <Play className="w-3.5 h-3.5 text-white fill-white" />
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

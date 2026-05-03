import { ChevronLeft, ChevronRight, Info, Play, Star } from "lucide-react";
import React, { useState, useEffect } from "react";

interface AnimeData {
  mal_id: number;
  title: string;
  title_arabic?: string;
  images?: {
    jpg?: { image_url?: string; large_image_url?: string };
    webp?: { image_url?: string; large_image_url?: string };
  };
  score?: number;
  genres?: Array<{ mal_id: number; name: string }>;
  synopsis?: string;
  type?: string;
  episodes?: number;
}

interface HeroBannerProps {
  animeList: AnimeData[];
  onNavigateToDetail?: (animeId: string) => void;
}

export default function HeroBanner({
  animeList,
  onNavigateToDetail,
}: HeroBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const featured = animeList.slice(0, 5);

  // biome-ignore lint/correctness/useExhaustiveDependencies: handleNext captured via closure
  useEffect(() => {
    if (featured.length <= 1) return;
    const timer = setInterval(() => {
      handleNext();
    }, 6000);
    return () => clearInterval(timer);
  }, [currentIndex, featured.length]);

  const handleNext = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % featured.length);
      setIsTransitioning(false);
    }, 350);
  };

  const handlePrev = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + featured.length) % featured.length);
      setIsTransitioning(false);
    }, 350);
  };

  if (!featured.length) {
    return (
      <div
        className="relative h-64 md:h-96 rounded-2xl overflow-hidden flex items-center justify-center"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.08 0.03 285), oklch(0.14 0.06 292))",
          border: "1px solid oklch(0.25 0.1 290 / 0.4)",
        }}
      >
        <p className="text-purple-300/60 font-cairo">جاري تحميل المحتوى...</p>
      </div>
    );
  }

  const current = featured[currentIndex];
  const imageUrl =
    current.images?.webp?.large_image_url ||
    current.images?.jpg?.large_image_url ||
    "/assets/generated/hero-banner.dim_1200x400.png";

  const isMovie = current.type?.toLowerCase() === "movie";

  return (
    <div className="relative h-72 md:h-[420px] rounded-2xl overflow-hidden group">
      {/* Background Image with scale transition */}
      <div
        className="absolute inset-0"
        style={{
          transition: "opacity 0.5s ease, transform 0.8s ease",
          opacity: isTransitioning ? 0 : 1,
          transform: isTransitioning ? "scale(1.05)" : "scale(1)",
        }}
      >
        <img
          src={imageUrl}
          alt={current.title_arabic || current.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Deep gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent" />

      {/* Animated purple glow at bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-48 animate-pulse-glow"
        style={{
          background:
            "linear-gradient(to top, oklch(0.28 0.16 292 / 0.45), transparent)",
          animationDuration: "3s",
        }}
      />

      {/* Content */}
      <div
        className="absolute bottom-0 left-0 right-0 p-6"
        style={{
          transition: "opacity 0.4s ease, transform 0.4s ease",
          opacity: isTransitioning ? 0 : 1,
          transform: isTransitioning ? "translateY(10px)" : "translateY(0)",
        }}
      >
        {/* Type + Genres */}
        <div className="flex flex-wrap gap-2 mb-3">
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
          {current.genres?.slice(0, 2).map((genre) => (
            <span
              key={genre.mal_id}
              className="text-xs px-2 py-0.5 rounded-full font-cairo"
              style={{
                background: "oklch(0.35 0.18 295 / 0.35)",
                color: "oklch(0.78 0.2 300)",
                border: "1px solid oklch(0.45 0.22 295 / 0.4)",
              }}
            >
              {genre.name}
            </span>
          ))}
        </div>

        {/* Title with neon glow */}
        <h2
          className="text-2xl md:text-4xl font-black text-white mb-2 line-clamp-2 font-cairo"
          style={{
            textShadow:
              "0 0 20px oklch(0.62 0.3 300 / 0.65), 0 0 40px oklch(0.62 0.3 300 / 0.35)",
          }}
        >
          {current.title_arabic || current.title}
        </h2>

        {/* Meta row */}
        <div className="flex items-center gap-3 mb-4">
          {current.score && (
            <div
              className="flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-black text-xs"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.6 0.2 80), oklch(0.7 0.22 88))",
              }}
            >
              <Star size={11} className="fill-black" />
              <span>{current.score.toFixed(1)}</span>
            </div>
          )}
          {current.episodes && (
            <span className="text-xs text-white/55 font-cairo">
              {current.episodes} حلقة
            </span>
          )}
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigateToDetail?.(String(current.mal_id))}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-cairo font-bold text-sm text-white transition-all duration-300 active:scale-95"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.4 0.22 293), oklch(0.58 0.28 298))",
              boxShadow:
                "0 0 14px oklch(0.55 0.28 298 / 0.55), 0 4px 15px oklch(0.4 0.22 293 / 0.4)",
            }}
          >
            <Play size={16} className="fill-white" />
            <span>مشاهدة الآن</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateToDetail?.(String(current.mal_id))}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-cairo font-bold text-sm text-white/80 hover:text-white transition-all duration-200"
            style={{
              background: "oklch(0.12 0.04 285 / 0.65)",
              backdropFilter: "blur(8px)",
              border: "1px solid oklch(0.4 0.18 290 / 0.45)",
            }}
          >
            <Info size={16} />
            <span>التفاصيل</span>
          </button>
        </div>
      </div>

      {/* Navigation Arrows — always visible on mobile, hover on desktop */}
      {featured.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            className="absolute top-1/2 right-4 -translate-y-1/2 p-2.5 rounded-full text-white transition-all duration-300 active:scale-90 md:opacity-0 md:group-hover:opacity-100"
            style={{
              background: "oklch(0.1 0.03 285 / 0.65)",
              backdropFilter: "blur(8px)",
              border: "1px solid oklch(0.45 0.22 295 / 0.35)",
            }}
          >
            <ChevronRight size={20} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="absolute top-1/2 left-4 -translate-y-1/2 p-2.5 rounded-full text-white transition-all duration-300 active:scale-90 md:opacity-0 md:group-hover:opacity-100"
            style={{
              background: "oklch(0.1 0.03 285 / 0.65)",
              backdropFilter: "blur(8px)",
              border: "1px solid oklch(0.45 0.22 295 / 0.35)",
            }}
          >
            <ChevronLeft size={20} />
          </button>
        </>
      )}

      {/* Pill dots indicator */}
      {featured.length > 1 && (
        <div className="absolute bottom-4 right-1/2 translate-x-1/2 flex items-center gap-1.5">
          {featured.map((item, idx) => (
            <button
              type="button"
              key={item.mal_id}
              onClick={() => setCurrentIndex(idx)}
              className="rounded-full transition-all duration-300"
              style={{
                width: idx === currentIndex ? "20px" : "6px",
                height: "6px",
                background:
                  idx === currentIndex
                    ? "linear-gradient(90deg, oklch(0.55 0.28 298), oklch(0.68 0.3 302))"
                    : "oklch(0.4 0.08 290 / 0.55)",
                boxShadow:
                  idx === currentIndex
                    ? "0 0 8px oklch(0.62 0.3 300 / 0.7)"
                    : "none",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

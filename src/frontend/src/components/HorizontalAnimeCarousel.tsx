import { ChevronLeft, ChevronRight } from "lucide-react";
import React, { useRef, useCallback } from "react";

interface HorizontalAnimeCarouselProps {
  children: React.ReactNode;
  className?: string;
  showArrows?: boolean;
}

export default function HorizontalAnimeCarousel({
  children,
  className = "",
  showArrows = true,
}: HorizontalAnimeCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = useCallback((direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 300;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  }, []);

  return (
    <div className={`relative group ${className}`}>
      {/* Left Arrow */}
      {showArrows && (
        <button
          type="button"
          onClick={() => scroll("left")}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full glass-dark flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:border-primary/50"
          style={{ right: "-12px" }}
          aria-label="تمرير يميناً"
        >
          <ChevronRight className="w-4 h-4 text-foreground" />
        </button>
      )}

      {/* Scroll Container */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-2"
        style={{
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {React.Children.map(children, (child) => (
          <div className="flex-shrink-0" style={{ scrollSnapAlign: "start" }}>
            {child}
          </div>
        ))}
      </div>

      {/* Right Arrow */}
      {showArrows && (
        <button
          type="button"
          onClick={() => scroll("right")}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full glass-dark flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:border-primary/50"
          style={{ left: "-12px" }}
          aria-label="تمرير يساراً"
        >
          <ChevronLeft className="w-4 h-4 text-foreground" />
        </button>
      )}
    </div>
  );
}

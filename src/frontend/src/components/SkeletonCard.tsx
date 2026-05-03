import React from "react";

interface SkeletonCardProps {
  variant?: "anime" | "character" | "episode" | "schedule";
  className?: string;
}

export default function SkeletonCard({
  variant = "anime",
  className = "",
}: SkeletonCardProps) {
  if (variant === "anime") {
    return (
      <div
        className={`rounded-xl overflow-hidden bg-card border border-border/30 ${className}`}
      >
        {/* Poster */}
        <div className="aspect-[2/3] shimmer" />
        {/* Info */}
        <div className="p-3 space-y-2">
          <div className="h-4 shimmer rounded-md w-3/4" />
          <div className="h-3 shimmer rounded-md w-1/2" />
          <div className="flex gap-2 mt-2">
            <div className="h-5 shimmer rounded-full w-12" />
            <div className="h-5 shimmer rounded-full w-10" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === "character") {
    return (
      <div
        className={`rounded-xl overflow-hidden bg-card border border-border/30 ${className}`}
      >
        <div className="aspect-[3/4] shimmer" />
        <div className="p-3 space-y-2">
          <div className="h-4 shimmer rounded-md w-2/3" />
          <div className="h-3 shimmer rounded-md w-1/2" />
        </div>
      </div>
    );
  }

  if (variant === "episode") {
    return (
      <div
        className={`flex gap-3 p-3 rounded-xl bg-card border border-border/30 ${className}`}
      >
        <div className="w-20 h-14 shimmer rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 shimmer rounded-md w-3/4" />
          <div className="h-3 shimmer rounded-md w-1/2" />
          <div className="h-3 shimmer rounded-md w-1/3" />
        </div>
      </div>
    );
  }

  if (variant === "schedule") {
    return (
      <div
        className={`flex gap-3 p-4 rounded-xl bg-card border border-border/30 ${className}`}
      >
        <div className="w-14 h-20 shimmer rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 shimmer rounded-md w-3/4" />
          <div className="h-3 shimmer rounded-md w-1/2" />
          <div className="h-3 shimmer rounded-md w-1/3" />
          <div className="flex gap-2 mt-1">
            <div className="h-5 shimmer rounded-full w-16" />
            <div className="h-5 shimmer rounded-full w-12" />
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export function SkeletonGrid({
  count = 6,
  variant = "anime" as SkeletonCardProps["variant"],
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholder
        <SkeletonCard key={i} variant={variant} />
      ))}
    </div>
  );
}

export function SkeletonList({
  count = 5,
  variant = "episode" as SkeletonCardProps["variant"],
}) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholder
        <SkeletonCard key={i} variant={variant} />
      ))}
    </div>
  );
}

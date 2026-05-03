import React from "react";

export type StatusFilter = "all" | "ongoing" | "completed" | "upcoming";

interface AnimeStatusFilterProps {
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
  className?: string;
}

const filters: { value: StatusFilter; label: string; emoji: string }[] = [
  { value: "all", label: "الكل", emoji: "🎌" },
  { value: "ongoing", label: "مستمر", emoji: "🟢" },
  { value: "completed", label: "منتهي", emoji: "✅" },
  { value: "upcoming", label: "قادم", emoji: "🔜" },
];

export default function AnimeStatusFilter({
  value,
  onChange,
  className = "",
}: AnimeStatusFilterProps) {
  return (
    <div
      className={`flex flex-row-reverse gap-2 flex-wrap ${className}`}
      dir="rtl"
    >
      {filters.map((filter) => {
        const isActive = value === filter.value;
        return (
          <button
            type="button"
            key={filter.value}
            onClick={() => onChange(filter.value)}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200
              ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/30 scale-105"
                  : "bg-card/60 text-muted-foreground border border-border hover:bg-card hover:text-foreground hover:border-primary/50"
              }
            `}
          >
            <span>{filter.emoji}</span>
            <span>{filter.label}</span>
          </button>
        );
      })}
    </div>
  );
}

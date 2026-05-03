import { ChevronLeft } from "lucide-react";
import type React from "react";

interface SectionHeaderProps {
  title: string;
  icon?: React.ReactNode;
  onSeeAll?: () => void;
  seeAllLabel?: string;
}

export default function SectionHeader({
  title,
  icon,
  onSeeAll,
  seeAllLabel = "عرض الكل",
}: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        {icon && (
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              background: "oklch(0.45 0.22 295 / 0.2)",
              border: "1px solid oklch(0.45 0.22 295 / 0.3)",
            }}
          >
            <span style={{ color: "oklch(0.62 0.30 300)" }}>{icon}</span>
          </div>
        )}
        <h2 className="text-lg font-bold text-foreground">{title}</h2>
        <div
          className="h-0.5 w-8 rounded-full"
          style={{
            background:
              "linear-gradient(90deg, oklch(0.62 0.30 300), transparent)",
          }}
        />
      </div>
      {onSeeAll && (
        <button
          type="button"
          onClick={onSeeAll}
          className="flex items-center gap-1 text-sm font-medium transition-all duration-200 hover-purple-glow px-3 py-1.5 rounded-lg"
          style={{ color: "oklch(0.62 0.30 300)" }}
        >
          <span>{seeAllLabel}</span>
          <ChevronLeft size={16} />
        </button>
      )}
    </div>
  );
}

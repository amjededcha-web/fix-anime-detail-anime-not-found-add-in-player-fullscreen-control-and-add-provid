import { Calendar, Sparkles } from "lucide-react";
import React from "react";
import ScheduleAnimeCard from "./ScheduleAnimeCard";
import SkeletonCard from "./SkeletonCard";

interface ScheduleEntry {
  title: string;
  posterUrl?: string;
  airTime?: string;
  episodeCount?: number;
  score?: number;
  type?: string;
  studio?: string;
}

interface ScheduleDaySectionProps {
  dayName: string;
  dayNameAr: string;
  entries: ScheduleEntry[];
  isToday?: boolean;
  isLoading?: boolean;
  onAnimeClick?: (title: string) => void;
}

export default function ScheduleDaySection({
  dayName: _dayName,
  dayNameAr,
  entries,
  isToday = false,
  isLoading = false,
  onAnimeClick,
}: ScheduleDaySectionProps) {
  return (
    <div
      className={`rounded-2xl overflow-hidden transition-all duration-200 ${
        isToday ? "border-2" : "border border-border/50 bg-card/50"
      }`}
      style={
        isToday
          ? {
              borderColor: "oklch(0.75 0.14 75 / 0.5)",
              background: "oklch(0.12 0.008 240)",
              boxShadow: "0 0 20px oklch(0.75 0.14 75 / 0.1)",
            }
          : {}
      }
    >
      {/* Day Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={
          isToday
            ? {
                background:
                  "linear-gradient(135deg, oklch(0.75 0.14 75 / 0.15), oklch(0.65 0.16 65 / 0.1))",
                borderBottom: "1px solid oklch(0.75 0.14 75 / 0.2)",
              }
            : {
                background: "oklch(0.14 0.009 240)",
                borderBottom: "1px solid oklch(0.22 0.01 240 / 0.5)",
              }
        }
      >
        <div className="flex items-center gap-2">
          {isToday ? (
            <Sparkles
              className="w-4 h-4"
              style={{ color: "oklch(0.85 0.14 75)" }}
            />
          ) : (
            <Calendar className="w-4 h-4 text-muted-foreground" />
          )}
          <span
            className="font-bold text-base font-cairo"
            style={
              isToday
                ? { color: "oklch(0.85 0.14 75)" }
                : { color: "oklch(0.85 0.01 60)" }
            }
          >
            {dayNameAr}
          </span>
          {isToday && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{
                background: "oklch(0.75 0.14 75 / 0.2)",
                color: "oklch(0.85 0.14 75)",
                border: "1px solid oklch(0.75 0.14 75 / 0.3)",
              }}
            >
              اليوم
            </span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          {isLoading ? "..." : `${entries.length} أنمي`}
        </span>
      </div>

      {/* Entries */}
      <div className="p-3 space-y-2">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
            <SkeletonCard key={i} variant="schedule" />
          ))
        ) : entries.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-muted-foreground text-sm">
              لا توجد حلقات مجدولة لهذا اليوم
            </p>
          </div>
        ) : (
          entries.map((entry, i) => (
            <ScheduleAnimeCard
              // biome-ignore lint/suspicious/noArrayIndexKey: schedule entries keyed by index
              key={i}
              {...entry}
              onClick={() => onAnimeClick?.(entry.title)}
            />
          ))
        )}
      </div>
    </div>
  );
}

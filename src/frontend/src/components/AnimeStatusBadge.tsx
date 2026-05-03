import React from "react";

export type AnimeStatusValue = "ongoing" | "completed" | "upcoming" | string;

interface AnimeStatusBadgeProps {
  status: AnimeStatusValue;
  className?: string;
  size?: "sm" | "md";
}

export function getStatusLabel(status: AnimeStatusValue): string {
  const normalized = normalizeStatus(status);
  switch (normalized) {
    case "ongoing":
      return "مستمر";
    case "completed":
      return "منتهي";
    case "upcoming":
      return "قادم";
    default:
      return "مستمر";
  }
}

export function normalizeStatus(
  status: AnimeStatusValue,
): "ongoing" | "completed" | "upcoming" {
  if (!status) return "ongoing";
  const s = status.toLowerCase();
  if (s === "ongoing" || s === "currently airing" || s === "airing")
    return "ongoing";
  if (s === "completed" || s === "finished airing" || s === "finished")
    return "completed";
  if (s === "upcoming" || s === "not yet aired" || s === "coming soon")
    return "upcoming";
  return "ongoing";
}

export default function AnimeStatusBadge({
  status,
  className = "",
  size = "sm",
}: AnimeStatusBadgeProps) {
  const normalized = normalizeStatus(status);

  const colorClasses = {
    ongoing: "bg-green-500/20 text-green-400 border border-green-500/40",
    completed: "bg-gray-500/20 text-gray-300 border border-gray-500/40",
    upcoming: "bg-amber-500/20 text-amber-400 border border-amber-500/40",
  };

  const sizeClasses = {
    sm: "text-[10px] px-1.5 py-0.5",
    md: "text-xs px-2 py-1",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${colorClasses[normalized]} ${sizeClasses[size]} ${className}`}
      dir="rtl"
    >
      {getStatusLabel(status)}
    </span>
  );
}

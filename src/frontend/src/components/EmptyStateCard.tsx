import { Inbox } from "lucide-react";
import type React from "react";

interface EmptyStateCardProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  imageUrl?: string;
}

export default function EmptyStateCard({
  title,
  description,
  icon,
  action,
  imageUrl,
}: EmptyStateCardProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={title}
          className="w-40 h-40 object-contain mb-6 opacity-70"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      ) : (
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6"
          style={{
            background: "oklch(0.35 0.18 295 / 0.15)",
            border: "1px solid oklch(0.45 0.22 295 / 0.25)",
          }}
        >
          <span style={{ color: "oklch(0.55 0.26 298)" }}>
            {icon || <Inbox size={36} />}
          </span>
        </div>
      )}

      <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
      {description && (
        <p className="text-muted-foreground text-sm mb-6 max-w-xs">
          {description}
        </p>
      )}

      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="btn-purple px-6 py-2.5 rounded-xl font-medium text-sm hover-purple-glow transition-all duration-300"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

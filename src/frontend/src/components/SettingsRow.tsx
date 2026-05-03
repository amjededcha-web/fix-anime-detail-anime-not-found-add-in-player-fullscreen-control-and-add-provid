import type { ReactNode } from "react";

interface SettingsRowProps {
  label: string;
  description?: string;
  control: ReactNode;
  showSeparator?: boolean;
  icon?: ReactNode;
  danger?: boolean;
}

export default function SettingsRow({
  label,
  description,
  control,
  showSeparator = true,
  icon,
  danger = false,
}: SettingsRowProps) {
  return (
    <>
      <div
        className="group flex items-center justify-between py-4 px-4 transition-colors duration-200"
        style={{
          borderBottom: showSeparator
            ? "1px solid oklch(0.18 0.06 290 / 0.6)"
            : "none",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.background =
            "oklch(0.12 0.04 290 / 0.5)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.background = "transparent";
        }}
      >
        {/* Label + description */}
        <div className="flex items-center gap-3 flex-1 pr-4 min-w-0">
          {icon && (
            <div
              className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: danger
                  ? "oklch(0.2 0.1 25 / 0.3)"
                  : "oklch(0.18 0.08 290 / 0.5)",
                border: danger
                  ? "1px solid oklch(0.45 0.2 25 / 0.3)"
                  : "1px solid oklch(0.3 0.12 292 / 0.4)",
              }}
            >
              <span
                style={{
                  color: danger ? "oklch(0.65 0.22 25)" : "oklch(0.65 0.2 300)",
                }}
              >
                {icon}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div
              className="font-semibold font-cairo text-sm"
              style={{
                color: danger ? "oklch(0.72 0.22 25)" : "oklch(0.92 0.02 285)",
              }}
            >
              {label}
            </div>
            {description && (
              <div
                className="text-xs mt-0.5 font-cairo leading-relaxed"
                style={{ color: "oklch(0.58 0.06 285)" }}
              >
                {description}
              </div>
            )}
          </div>
        </div>
        {/* Control */}
        <div className="flex-shrink-0">{control}</div>
      </div>
    </>
  );
}

import { ArrowRight } from "lucide-react";
import type React from "react";

interface MobileTopBarProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightActions?: React.ReactNode;
  truncateTitle?: boolean;
}

export default function MobileTopBar({
  title,
  showBack = false,
  onBack,
  rightActions,
  truncateTitle = false,
}: MobileTopBarProps) {
  return (
    <div className="sticky top-0 z-40 glass-dark border-b border-border">
      <div className="flex items-center h-14 px-4 gap-3">
        {/* Back Button */}
        {showBack && onBack && (
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl text-muted-foreground hover:text-accent hover:bg-primary/10 transition-all duration-200 flex-shrink-0"
          >
            <ArrowRight size={20} />
          </button>
        )}

        {/* Title */}
        <h1
          className={`flex-1 text-base font-bold text-foreground text-right ${
            truncateTitle ? "truncate" : ""
          }`}
        >
          {title}
        </h1>

        {/* Right Actions */}
        {rightActions && (
          <div className="flex items-center gap-1 flex-shrink-0">
            {rightActions}
          </div>
        )}
      </div>
    </div>
  );
}

import { Heart, Home, LayoutDashboard, Search, Settings } from "lucide-react";
import type React from "react";

type NavPage = "home" | "search" | "favorites" | "settings" | "office";

interface BottomNavBarProps {
  currentPage: string;
  onNavigate: (page: NavPage) => void;
}

const NAV_ITEMS: { page: NavPage; icon: React.ReactNode; label: string }[] = [
  {
    page: "settings",
    icon: <Settings className="w-5 h-5" />,
    label: "الإعدادات",
  },
  {
    page: "office",
    icon: <LayoutDashboard className="w-5 h-5" />,
    label: "مكتبتي",
  },
  { page: "favorites", icon: <Heart className="w-5 h-5" />, label: "المفضلة" },
  { page: "search", icon: <Search className="w-5 h-5" />, label: "بحث" },
  { page: "home", icon: <Home className="w-5 h-5" />, label: "الرئيسية" },
];

export default function BottomNavBar({
  currentPage,
  onNavigate,
}: BottomNavBarProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50"
      dir="rtl"
      style={{
        background: "oklch(0.05 0.02 285 / 0.94)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderTop: "1px solid oklch(0.28 0.12 292 / 0.4)",
        boxShadow: "0 -2px 20px oklch(0.22 0.12 292 / 0.3)",
      }}
    >
      <div className="flex items-center justify-around h-[62px] px-2">
        {NAV_ITEMS.map(({ page, icon, label }) => {
          const isActive = currentPage === page;
          return (
            <button
              type="button"
              key={page}
              onClick={() => onNavigate(page)}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full relative transition-all duration-300 active:scale-90"
              aria-label={label}
              style={{ color: isActive ? "white" : "oklch(0.5 0.1 290)" }}
            >
              {/* Active background pill */}
              {isActive && (
                <div
                  className="absolute top-3 left-1/2 -translate-x-1/2 rounded-full"
                  style={{
                    width: "44px",
                    height: "30px",
                    background:
                      "linear-gradient(135deg, oklch(0.32 0.18 292 / 0.8), oklch(0.48 0.24 296 / 0.7))",
                    boxShadow: "0 0 14px oklch(0.5 0.24 296 / 0.4)",
                  }}
                />
              )}

              <span
                className="relative z-10 transition-all duration-300"
                style={{
                  transform: isActive
                    ? "translateY(-1px) scale(1.1)"
                    : "scale(1)",
                  color: isActive ? "white" : "oklch(0.5 0.1 290)",
                  filter: isActive
                    ? "drop-shadow(0 0 6px oklch(0.62 0.3 300 / 0.7))"
                    : "none",
                }}
              >
                {icon}
              </span>
              <span
                className="text-[10px] font-cairo relative z-10 transition-all duration-200"
                style={{
                  color: isActive
                    ? "oklch(0.8 0.18 298)"
                    : "oklch(0.45 0.08 290)",
                  fontWeight: isActive ? "700" : "500",
                }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

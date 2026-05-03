import { Button } from "@/components/ui/button";
import {
  Bot,
  Calendar,
  Clock,
  Heart,
  Newspaper,
  Search,
  Settings,
  Users,
} from "lucide-react";
import React from "react";
import HomeContextMenu from "./HomeContextMenu";
import NotificationCenter from "./NotificationCenter";

interface HeaderProps {
  currentPage:
    | "home"
    | "search"
    | "favorites"
    | "watched"
    | "settings"
    | "detail"
    | "news"
    | "schedule"
    | "characters"
    | "favoriteCharacters";
  onNavigateHome: () => void;
  onNavigateSearch: () => void;
  onNavigateFavorites: () => void;
  onNavigateWatched: () => void;
  onNavigateSettings: () => void;
  onNavigateNews: () => void;
  onNavigateSchedule: () => void;
  onNavigateOffice?: () => void;
  onNavigateAssistant?: () => void;
  onNavigateSeasons?: () => void;
  onNavigateCharacters?: () => void;
  onNavigateFavoriteCharacters?: () => void;
}

export default function Header({
  currentPage,
  onNavigateHome,
  onNavigateSearch,
  onNavigateFavorites,
  onNavigateWatched,
  onNavigateSettings,
  onNavigateNews,
  onNavigateSchedule,
  onNavigateOffice,
  onNavigateAssistant,
  onNavigateSeasons,
  onNavigateCharacters,
  onNavigateFavoriteCharacters,
}: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-40 w-full"
      style={{
        background: "oklch(0.05 0.02 285 / 0.92)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid oklch(0.28 0.12 292 / 0.4)",
        boxShadow: "0 2px 20px oklch(0.25 0.14 292 / 0.25)",
      }}
    >
      <div className="container flex h-14 items-center justify-between px-4">
        {/* Left: Context Menu */}
        <div className="flex items-center gap-2">
          <HomeContextMenu
            onNavigateHome={onNavigateHome}
            onNavigateSearch={onNavigateSearch}
            onNavigateFavorites={onNavigateFavorites}
            onNavigateWatched={onNavigateWatched}
            onNavigateSettings={onNavigateSettings}
            onNavigateNews={onNavigateNews}
            onNavigateSchedule={onNavigateSchedule}
            onNavigateOffice={onNavigateOffice}
            onNavigateAssistant={onNavigateAssistant}
            onNavigateSeasons={onNavigateSeasons}
            onNavigateCharacters={onNavigateCharacters}
            onNavigateFavoriteCharacters={onNavigateFavoriteCharacters}
          />
        </div>

        {/* Center: Nav Icons */}
        <div className="flex items-center gap-0.5">
          {onNavigateAssistant && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onNavigateAssistant}
              title="\u0627\u0644\u0645\u0633\u0627\u0639\u062f \u0627\u0644\u0630\u0643\u064a"
              className="h-9 w-9 text-white/50 hover:text-purple-300 hover:bg-purple-900/30 transition-all duration-200"
            >
              <Bot className="h-4 w-4" />
            </Button>
          )}

          {onNavigateCharacters && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onNavigateCharacters}
              title="\u0627\u0644\u0634\u062e\u0635\u064a\u0627\u062a"
              className={`h-9 w-9 transition-all duration-200 ${
                currentPage === "characters"
                  ? "text-white purple-glow-sm"
                  : "text-white/50 hover:text-purple-300 hover:bg-purple-900/30"
              }`}
              style={
                currentPage === "characters"
                  ? {
                      background:
                        "linear-gradient(135deg, oklch(0.35 0.2 293 / 0.6), oklch(0.5 0.24 296 / 0.6))",
                    }
                  : {}
              }
            >
              <Users className="h-4 w-4" />
            </Button>
          )}

          {(
            [
              {
                page: "search",
                icon: <Search className="h-4 w-4" />,
                fn: onNavigateSearch,
                title: "\u0628\u062d\u062b",
              },
              {
                page: "news",
                icon: <Newspaper className="h-4 w-4" />,
                fn: onNavigateNews,
                title: "\u0623\u062e\u0628\u0627\u0631",
              },
              {
                page: "schedule",
                icon: <Calendar className="h-4 w-4" />,
                fn: onNavigateSchedule,
                title: "\u062c\u062f\u0648\u0644",
              },
              {
                page: "favorites",
                icon: <Heart className="h-4 w-4" />,
                fn: onNavigateFavorites,
                title: "\u0645\u0641\u0636\u0644\u0629",
              },
              {
                page: "watched",
                icon: <Clock className="h-4 w-4" />,
                fn: onNavigateWatched,
                title: "\u0645\u0634\u0627\u0647\u062f\u0629",
              },
              {
                page: "settings",
                icon: <Settings className="h-4 w-4" />,
                fn: onNavigateSettings,
                title: "\u0625\u0639\u062f\u0627\u062f\u0627\u062a",
              },
            ] as const
          ).map(({ page, icon, fn, title }) => (
            <Button
              key={page}
              variant="ghost"
              size="icon"
              onClick={fn}
              title={title}
              className={`h-9 w-9 transition-all duration-200 ${
                currentPage === page
                  ? "text-white purple-glow-sm"
                  : "text-white/50 hover:text-purple-300 hover:bg-purple-900/30"
              }`}
              style={
                currentPage === page
                  ? {
                      background:
                        "linear-gradient(135deg, oklch(0.35 0.2 293 / 0.6), oklch(0.5 0.24 296 / 0.6))",
                    }
                  : {}
              }
            >
              {icon}
            </Button>
          ))}
        </div>

        {/* Right: NotificationCenter + Logo */}
        <div className="flex items-center gap-1">
          <NotificationCenter />
          <button
            type="button"
            onClick={onNavigateHome}
            className="text-xl font-black font-cairo hover:opacity-90 transition-opacity"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.75 0.2 300), oklch(0.92 0.1 300), oklch(0.65 0.28 298))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              filter: "drop-shadow(0 0 10px oklch(0.62 0.3 300 / 0.6))",
            }}
          >
            ZenxAnime
          </button>
        </div>
      </div>
    </header>
  );
}

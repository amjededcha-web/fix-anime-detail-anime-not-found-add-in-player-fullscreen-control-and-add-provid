import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bot,
  Briefcase,
  Calendar,
  Clock,
  Film,
  Heart,
  Home,
  Menu,
  Newspaper,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { useAuthActions } from "../hooks/useAuthActions";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface HomeContextMenuProps {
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

export default function HomeContextMenu({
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
}: HomeContextMenuProps) {
  const { identity, loginStatus } = useInternetIdentity();
  const { handleLogin, handleLogout } = useAuthActions();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Menu className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuItem onClick={onNavigateHome}>
          <Home className="ml-2 h-4 w-4" />
          <span>الرئيسية</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onNavigateSearch}>
          <Search className="ml-2 h-4 w-4" />
          <span>البحث</span>
        </DropdownMenuItem>
        {onNavigateCharacters && (
          <DropdownMenuItem onClick={onNavigateCharacters}>
            <Users className="ml-2 h-4 w-4" />
            <span>الشخصيات</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onNavigateFavorites}>
          <Heart className="ml-2 h-4 w-4" />
          <span>المفضلة</span>
        </DropdownMenuItem>
        {onNavigateFavoriteCharacters && (
          <DropdownMenuItem onClick={onNavigateFavoriteCharacters}>
            <Heart className="ml-2 h-4 w-4" />
            <span>الشخصيات المفضلة</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={onNavigateWatched}>
          <Clock className="ml-2 h-4 w-4" />
          <span>المشاهدة</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onNavigateNews}>
          <Newspaper className="ml-2 h-4 w-4" />
          <span>الأخبار</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onNavigateSchedule}>
          <Calendar className="ml-2 h-4 w-4" />
          <span>الجدول الأسبوعي</span>
        </DropdownMenuItem>
        {onNavigateSeasons && (
          <DropdownMenuItem onClick={onNavigateSeasons}>
            <Film className="ml-2 h-4 w-4" />
            <span>جميع المواسم</span>
          </DropdownMenuItem>
        )}
        {onNavigateAssistant && (
          <DropdownMenuItem onClick={onNavigateAssistant}>
            <Bot className="ml-2 h-4 w-4" />
            <span>المساعد الذكي</span>
          </DropdownMenuItem>
        )}
        {onNavigateOffice && isAuthenticated && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onNavigateOffice}>
              <Briefcase className="ml-2 h-4 w-4" />
              <span>المكتب</span>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onNavigateSettings}>
          <Settings className="ml-2 h-4 w-4" />
          <span>الإعدادات</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {isAuthenticated ? (
          <DropdownMenuItem onClick={handleLogout}>
            <span>تسجيل الخروج</span>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onClick={handleLogin} disabled={isLoggingIn}>
            <span>{isLoggingIn ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}</span>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  Bell,
  BookMarked,
  BookOpen,
  Calendar,
  CalendarClock,
  Clock,
  Download,
  Flame,
  Grid3X3,
  Heart,
  History,
  Home,
  Layers,
  ListChecks,
  LogIn,
  LogOut,
  Mic2,
  Search,
  Settings,
  Shuffle,
  TrendingUp,
  User,
  Users,
  X,
} from "lucide-react";
import React from "react";

type Page =
  | "home"
  | "search"
  | "detail"
  | "favorites"
  | "watched"
  | "settings"
  | "privacy"
  | "copyright"
  | "appinfo"
  | "contact"
  | "about"
  | "news"
  | "newsArticle"
  | "schedule"
  | "office"
  | "auth"
  | "assistant"
  | "seasons"
  | "characters"
  | "favoriteCharacters"
  | "characterDetail";

interface NavigationDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  username?: string;
  userHandle?: string;
  isLoggedIn?: boolean;
  onLoginRequest?: () => void;
  onLogout?: () => void;
}

interface NavItem {
  label: string;
  icon: React.ReactNode;
  page: Page;
}

const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    label: "الصفحة الرئيسية",
    icon: <Home className="w-5 h-5" />,
    page: "home",
  },
  {
    label: "أحدث الحلقات",
    icon: <Clock className="w-5 h-5" />,
    page: "home",
  },
  { label: "بحث", icon: <Search className="w-5 h-5" />, page: "search" },
  {
    label: "اختر أنمي عشوائي",
    icon: <Shuffle className="w-5 h-5" />,
    page: "search",
  },
  {
    label: "الإصدارات الأخيرة",
    icon: <Flame className="w-5 h-5" />,
    page: "news",
  },
  {
    label: "أحدث إصدارات الدبلجة",
    icon: <Mic2 className="w-5 h-5" />,
    page: "news",
  },
  {
    label: "الأنميات الأكثر رواجاً",
    icon: <TrendingUp className="w-5 h-5" />,
    page: "search",
  },
  { label: "الجدول", icon: <Calendar className="w-5 h-5" />, page: "schedule" },
  {
    label: "تعرض قريباً",
    icon: <CalendarClock className="w-5 h-5" />,
    page: "schedule",
  },
  {
    label: "المكتبة",
    icon: <BookOpen className="w-5 h-5" />,
    page: "favorites",
  },
  { label: "المواسم", icon: <Layers className="w-5 h-5" />, page: "seasons" },
  {
    label: "سجل المشاهدة",
    icon: <History className="w-5 h-5" />,
    page: "watched",
  },
];

const SECONDARY_NAV_ITEMS: NavItem[] = [
  {
    label: "التنزيلات/وضع عدم الاتصال",
    icon: <Download className="w-5 h-5" />,
    page: "settings",
  },
  {
    label: "قائمتي",
    icon: <ListChecks className="w-5 h-5" />,
    page: "favorites",
  },
  {
    label: "القوائم المخصصة",
    icon: <BookMarked className="w-5 h-5" />,
    page: "favorites",
  },
  {
    label: "أنميات مع تنبيهات مُفعلة",
    icon: <Bell className="w-5 h-5" />,
    page: "settings",
  },
  {
    label: "الشخصيات الشعبية",
    icon: <Users className="w-5 h-5" />,
    page: "characters",
  },
  {
    label: "الشخصيات المفضلة",
    icon: <Heart className="w-5 h-5" />,
    page: "favoriteCharacters",
  },
  {
    label: "تطبيقاتنا الأخرى",
    icon: <Grid3X3 className="w-5 h-5" />,
    page: "about",
  },
  {
    label: "الإعدادات",
    icon: <Settings className="w-5 h-5" />,
    page: "settings",
  },
];

const PRIMARY_SEPARATORS = new Set([0, 2, 3, 6, 9, 11]);
const SECONDARY_SEPARATORS = new Set([0, 3, 5]);

export default function NavigationDrawer({
  isOpen,
  onOpenChange,
  currentPage,
  onNavigate,
  username = "Luffy1071",
  userHandle = "@8hhjj692dm-7528",
  isLoggedIn = false,
  onLoginRequest,
  onLogout,
}: NavigationDrawerProps) {
  const handleNavigate = (page: Page) => {
    onNavigate(page);
    onOpenChange(false);
  };

  const handleLoginClick = () => {
    onOpenChange(false);
    onLoginRequest?.();
  };

  const handleLogoutClick = () => {
    onOpenChange(false);
    onLogout?.();
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="p-0 border-0 w-[85vw] max-w-[340px] bg-black"
        style={{ direction: "rtl" }}
      >
        <ScrollArea className="h-full w-full">
          <div className="flex flex-col min-h-full bg-black">
            {/* ── Header ── */}
            <div className="flex items-start justify-between px-4 pt-5 pb-4 border-b border-white/10">
              {isLoggedIn ? (
                /* Logged-in: Avatar + Name + Logout */
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Avatar
                    className="w-14 h-14 flex-shrink-0 border-2"
                    style={{ borderColor: "oklch(0.45 0.22 295 / 0.6)" }}
                  >
                    <AvatarImage
                      src="/assets/generated/default-avatar.dim_256x256.png"
                      alt={username}
                    />
                    <AvatarFallback
                      className="font-bold text-lg font-cairo text-white"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.35 0.2 293), oklch(0.55 0.26 298))",
                      }}
                    >
                      {username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <span className="text-white font-bold text-base font-cairo leading-tight block truncate">
                      {username}
                    </span>
                    <span className="text-white/40 text-xs font-mono mt-0.5 block truncate">
                      {userHandle}
                    </span>
                    {onLogout && (
                      <button
                        type="button"
                        onClick={handleLogoutClick}
                        className="flex items-center gap-1.5 text-red-400/70 hover:text-red-400 text-xs font-cairo mt-1.5 transition-colors"
                        data-ocid="drawer.logout_button"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        تسجيل الخروج
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                /* Guest: Login prompt */
                <div className="flex flex-col gap-2.5 flex-1 ml-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        background: "oklch(0.15 0.06 290 / 0.7)",
                        border: "1px solid oklch(0.3 0.12 292 / 0.4)",
                      }}
                    >
                      <User className="w-6 h-6 text-purple-400/70" />
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm font-cairo leading-tight">
                        مرحباً بك في ZenxAnime
                      </p>
                      <p className="text-white/40 text-xs font-cairo mt-0.5 leading-relaxed">
                        سجّل دخولك للاستفادة من كل الميزات
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-ocid="drawer.login.button"
                    onClick={handleLoginClick}
                    className="flex items-center justify-center gap-2 w-full text-white text-sm font-bold font-cairo py-2.5 px-4 rounded-xl transition-all duration-200 active:scale-95 hover:brightness-110"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.35 0.2 293), oklch(0.55 0.26 298))",
                      boxShadow: "0 0 12px oklch(0.5 0.24 296 / 0.35)",
                    }}
                  >
                    <LogIn className="w-4 h-4" />
                    تسجيل الدخول / إنشاء حساب
                  </button>
                </div>
              )}

              {/* Actions: search + close */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavigate("search")}
                  className="text-white/50 hover:text-white transition-colors p-1"
                  aria-label="بحث"
                >
                  <Search className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="text-white/50 hover:text-white transition-colors p-1"
                  aria-label="إغلاق"
                  data-ocid="drawer.close_button"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* ── Primary Navigation ── */}
            <nav className="flex flex-col py-2">
              {PRIMARY_NAV_ITEMS.map((item, idx) => {
                const isActive =
                  item.page === currentPage &&
                  item.label === "الصفحة الرئيسية" &&
                  currentPage === "home";
                return (
                  <React.Fragment key={item.label}>
                    <button
                      type="button"
                      onClick={() => handleNavigate(item.page)}
                      data-ocid={`drawer.nav_item.${idx + 1}`}
                      className="flex items-center justify-between w-full px-5 py-3.5 text-right transition-all duration-200 group"
                      style={
                        isActive
                          ? {
                              background: "oklch(0.35 0.18 293 / 0.2)",
                              borderRight: "3px solid oklch(0.55 0.26 298)",
                            }
                          : {}
                      }
                    >
                      <span
                        className={`text-sm font-cairo font-medium transition-colors ${
                          isActive
                            ? "text-purple-300"
                            : "text-white/80 group-hover:text-white"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span
                        className={`flex-shrink-0 transition-colors ${
                          isActive
                            ? "text-purple-400"
                            : "text-white/40 group-hover:text-purple-400"
                        }`}
                      >
                        {item.icon}
                      </span>
                    </button>
                    {PRIMARY_SEPARATORS.has(idx) && (
                      <Separator className="bg-white/8 my-1" />
                    )}
                  </React.Fragment>
                );
              })}
            </nav>

            {/* ── Secondary Navigation ── */}
            <Separator className="bg-white/10" />
            <nav className="flex flex-col py-2">
              {SECONDARY_NAV_ITEMS.map((item, idx) => (
                <React.Fragment key={item.label}>
                  <button
                    type="button"
                    onClick={() => handleNavigate(item.page)}
                    data-ocid={`drawer.secondary_item.${idx + 1}`}
                    className="flex items-center justify-between w-full px-5 py-3.5 text-right text-white/70 hover:text-white hover:bg-white/5 transition-all duration-200 group"
                  >
                    <span className="text-sm font-cairo font-medium">
                      {item.label}
                    </span>
                    <span className="flex-shrink-0 text-white/40 group-hover:text-purple-400 transition-colors">
                      {item.icon}
                    </span>
                  </button>
                  {SECONDARY_SEPARATORS.has(idx) && (
                    <Separator className="bg-white/8 my-1" />
                  )}
                </React.Fragment>
              ))}
            </nav>

            {/* Bottom padding */}
            <div className="h-8" />
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

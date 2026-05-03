import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  Calendar,
  Clock,
  Film,
  RefreshCw,
  Search,
  Star,
  Tv,
  WifiOff,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import MobileTopBar from "../components/MobileTopBar";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import {
  DAYS,
  type JikanAnimeEntry,
  useWeeklySchedule,
} from "../hooks/useWeeklySchedule";

interface WeeklySchedulePageProps {
  onNavigateToDetail: (animeId: string) => void;
}

function getTodayDayKey(): string {
  const dayIndex = new Date().getDay();
  const map: Record<number, string> = {
    0: "sunday",
    1: "monday",
    2: "tuesday",
    3: "wednesday",
    4: "thursday",
    5: "friday",
    6: "saturday",
  };
  return map[dayIndex] ?? "monday";
}

function getNextAirCountdown(airTime: string): string | null {
  try {
    const [hours, minutes] = airTime.split(":").map(Number);
    const now = new Date();
    const air = new Date();
    air.setHours(hours, minutes, 0, 0);
    if (air <= now) air.setDate(air.getDate() + 7);
    const diff = Math.floor((air.getTime() - now.getTime()) / 60000);
    if (diff < 60) return `بعد ${diff} دقيقة`;
    if (diff < 1440) return `بعد ${Math.floor(diff / 60)} ساعة`;
    return null;
  } catch {
    return null;
  }
}

function AnimeScheduleCard({
  anime,
  onNavigateToDetail,
  isToday,
}: {
  anime: JikanAnimeEntry;
  onNavigateToDetail: (id: string) => void;
  isToday: boolean;
}) {
  const imageUrl =
    anime.images?.webp?.image_url ||
    anime.images?.jpg?.large_image_url ||
    anime.images?.jpg?.image_url ||
    "/assets/generated/anime-poster-placeholder.dim_300x400.png";

  const studioName = anime.studios?.[0]?.name || "غير معروف";
  const airTime = anime.broadcast?.time || null;
  const episodeCount = anime.episodes ?? null;
  const score = anime.score ?? null;
  const countdown = isToday && airTime ? getNextAirCountdown(airTime) : null;

  return (
    <button
      type="button"
      className="w-full text-right"
      onClick={() => onNavigateToDetail(String(anime.mal_id))}
      data-ocid="schedule.card"
    >
      <Card className="overflow-hidden border-border/40 bg-card/80 hover:bg-card transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover-purple-glow group">
        <CardContent className="p-0">
          <div className="flex gap-0">
            <div className="relative flex-shrink-0 w-20 h-28 overflow-hidden">
              <img
                src={imageUrl}
                alt={anime.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src =
                    "/assets/generated/anime-poster-placeholder.dim_300x400.png";
                }}
              />
              {score !== null && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-1 py-1">
                  <div className="flex items-center gap-0.5">
                    <Star className="h-2.5 w-2.5 text-yellow-400 fill-yellow-400" />
                    <span className="text-[10px] font-bold text-white">
                      {score.toFixed(1)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 p-3 min-w-0 flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-sm leading-tight line-clamp-2 text-foreground group-hover:text-accent transition-colors">
                  {anime.title}
                </h3>
                {anime.title_japanese && (
                  <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">
                    {anime.title_japanese}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 mt-2">
                {airTime && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 text-accent" />
                    <span>{airTime}</span>
                    {countdown && (
                      <span
                        className="text-[10px] px-1 py-0.5 rounded font-cairo"
                        style={{
                          background: "oklch(0.45 0.22 295 / 0.15)",
                          color: "oklch(0.78 0.22 298)",
                        }}
                      >
                        {countdown}
                      </span>
                    )}
                  </div>
                )}
                {episodeCount !== null && (
                  <Badge
                    variant="secondary"
                    className="text-[10px] px-1.5 py-0 h-4 bg-muted/60 text-muted-foreground"
                  >
                    <Tv className="h-2.5 w-2.5 ml-0.5" />
                    {episodeCount} حلقة
                  </Badge>
                )}
                {anime.type && (
                  <Badge
                    variant="outline"
                    className="text-[10px] px-1.5 py-0 h-4 border-primary/30 text-accent"
                  >
                    {anime.type}
                  </Badge>
                )}
                {anime.status === "Currently Airing" && (
                  <Badge
                    className="text-[10px] px-1.5 py-0 h-4"
                    style={{
                      background: "oklch(0.45 0.22 295 / 0.2)",
                      color: "oklch(0.78 0.22 298)",
                      border: "1px solid oklch(0.45 0.22 295 / 0.3)",
                    }}
                  >
                    يُبث
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-1 mt-1.5">
                <Film className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                <span className="text-[11px] text-muted-foreground truncate">
                  {studioName}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </button>
  );
}

function SkeletonCard() {
  return (
    <Card className="overflow-hidden border-border/40">
      <CardContent className="p-0">
        <div className="flex gap-0">
          <Skeleton className="w-20 h-28 flex-shrink-0 rounded-none" />
          <div className="flex-1 p-3 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <div className="flex gap-1.5 mt-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const GENRE_FILTERS = [
  { label: "الكل", value: "all" },
  { label: "أكشن", value: "Action" },
  { label: "مغامرة", value: "Adventure" },
  { label: "كوميدي", value: "Comedy" },
  { label: "دراما", value: "Drama" },
  { label: "خيال علمي", value: "Sci-Fi" },
  { label: "رومانسي", value: "Romance" },
];

export default function WeeklySchedulePage({
  onNavigateToDetail,
}: WeeklySchedulePageProps) {
  const {
    data: scheduleDays,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useWeeklySchedule();
  const { isOnline } = useOnlineStatus();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string>(() =>
    getTodayDayKey(),
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | "airing" | "completed"
  >("all");
  const [genreFilter, setGenreFilter] = useState("all");
  const [search, setSearch] = useState("");

  const handleRefresh = async () => {
    if (!isOnline) {
      toast.error("لا يوجد اتصال بالإنترنت");
      return;
    }
    if (isRefreshing || isFetching) return;
    setIsRefreshing(true);
    try {
      await refetch();
      toast.success("تم تحديث الجدول");
    } catch {
      toast.error("فشل تحديث الجدول");
    } finally {
      setIsRefreshing(false);
    }
  };

  const todayKey = getTodayDayKey();

  const filteredEntries = useMemo(() => {
    if (!scheduleDays) return [];
    const dayData = scheduleDays.find((d) => d.day === selectedDay);
    let entries = dayData?.entries ?? [];

    if (statusFilter === "airing") {
      entries = entries.filter((a) => a.status === "Currently Airing");
    } else if (statusFilter === "completed") {
      entries = entries.filter((a) => a.status === "Finished Airing");
    }

    if (genreFilter !== "all") {
      entries = entries.filter((a) =>
        a.genres?.some((g) => g.name === genreFilter),
      );
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      entries = entries.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.title_japanese?.toLowerCase().includes(q),
      );
    }

    return entries;
  }, [scheduleDays, selectedDay, statusFilter, genreFilter, search]);

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <MobileTopBar
        title="الجدول الأسبوعي"
        rightActions={
          <button
            type="button"
            onClick={handleRefresh}
            className="p-2 rounded-xl text-muted-foreground hover:text-accent hover:bg-primary/10 transition-all duration-200"
            title="تحديث"
            disabled={isRefreshing || isFetching}
          >
            <RefreshCw
              className={`h-5 w-5 ${isRefreshing || isFetching ? "animate-spin" : ""}`}
            />
          </button>
        }
      />

      <div className="container max-w-2xl py-4 px-4 space-y-4">
        {!isOnline && (
          <Card className="border-destructive/50 bg-destructive/10">
            <CardContent className="p-3">
              <div className="flex items-center gap-3">
                <WifiOff className="h-5 w-5 text-destructive flex-shrink-0" />
                <p className="text-sm text-destructive">
                  لا يوجد اتصال بالإنترنت.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Header */}
        <div className="flex items-center gap-3 pb-1">
          <div
            className="p-2 rounded-xl"
            style={{
              background: "oklch(0.45 0.22 295 / 0.15)",
              border: "1px solid oklch(0.45 0.22 295 / 0.3)",
            }}
          >
            <Calendar className="h-5 w-5 text-accent" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              الجدول الأسبوعي
            </h1>
            <p className="text-xs text-muted-foreground">أنمي الموسم الحالي</p>
          </div>
        </div>

        {/* Day Tabs */}
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-2 pb-2">
            {DAYS.map(({ key, ar }) => {
              const isToday = key === todayKey;
              const isSelected = key === selectedDay;
              const dayData = scheduleDays?.find((d) => d.day === key);
              const count = dayData?.entries.length ?? 0;
              return (
                <button
                  type="button"
                  key={key}
                  onClick={() => setSelectedDay(key)}
                  className={`relative flex-shrink-0 flex flex-col items-center gap-0.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isSelected
                      ? "text-white shadow-lg scale-105 purple-glow-sm"
                      : isToday
                        ? "border hover:opacity-80"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent"
                  }`}
                  style={
                    isSelected
                      ? {
                          background:
                            "linear-gradient(135deg, oklch(0.40 0.20 293), oklch(0.55 0.26 298))",
                        }
                      : isToday
                        ? {
                            background: "oklch(0.45 0.22 295 / 0.15)",
                            borderColor: "oklch(0.45 0.22 295 / 0.4)",
                            color: "oklch(0.62 0.30 300)",
                          }
                        : {}
                  }
                >
                  <span>{ar}</span>
                  {!isLoading && count > 0 && (
                    <span
                      className="text-[10px] font-bold"
                      style={{
                        color: isSelected
                          ? "rgba(255,255,255,0.7)"
                          : "oklch(0.62 0.30 300)",
                      }}
                    >
                      {count}
                    </span>
                  )}
                  {isToday && !isSelected && (
                    <span
                      className="absolute -top-1 -right-1 w-2 h-2 rounded-full border border-background"
                      style={{ background: "oklch(0.62 0.30 300)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        {/* Status Filter */}
        {!isLoading && !error && (
          <div className="flex gap-2 flex-wrap">
            {(["all", "airing", "completed"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className="text-xs px-3 py-1.5 rounded-full font-cairo transition-all duration-200"
                style={
                  statusFilter === s
                    ? {
                        background:
                          "linear-gradient(135deg, oklch(0.40 0.20 293), oklch(0.55 0.26 298))",
                        color: "white",
                      }
                    : {
                        background: "oklch(0.12 0.04 290 / 0.5)",
                        color: "oklch(0.65 0.12 290)",
                        border: "1px solid oklch(0.25 0.08 290 / 0.5)",
                      }
                }
              >
                {s === "all" ? "الكل" : s === "airing" ? "يُبث حالياً" : "مكتمل"}
              </button>
            ))}
          </div>
        )}

        {/* Genre Filter Chips */}
        {!isLoading && !error && (
          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-2 pb-1">
              {GENRE_FILTERS.map((g) => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setGenreFilter(g.value)}
                  className="flex-shrink-0 text-xs px-3 py-1 rounded-full font-cairo transition-all duration-200"
                  style={
                    genreFilter === g.value
                      ? {
                          background: "oklch(0.45 0.22 295 / 0.25)",
                          color: "oklch(0.78 0.22 298)",
                          border: "1px solid oklch(0.45 0.22 295 / 0.5)",
                        }
                      : {
                          background: "oklch(0.10 0.03 285 / 0.5)",
                          color: "oklch(0.55 0.08 290)",
                          border: "1px solid oklch(0.22 0.07 290 / 0.4)",
                        }
                  }
                >
                  {g.label}
                </button>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        )}

        {/* Search */}
        {!isLoading && !error && (
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="ابحث في الجدول..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-9 text-right bg-card/50 border-primary/20 focus:border-primary/50 font-cairo text-sm"
              dir="rtl"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshCw className="h-4 w-4 animate-spin text-accent" />
              <span>جارٍ تحميل الجدول من Jikan API...</span>
            </div>
            {Array.from({ length: 5 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholder
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <Card className="border-destructive/50">
            <CardContent className="p-6">
              <div className="flex flex-col items-center gap-4 text-center">
                <AlertCircle className="h-12 w-12 text-destructive" />
                <div>
                  <h3 className="font-bold text-lg mb-2">فشل تحميل الجدول</h3>
                  <p className="text-muted-foreground mb-4 text-sm">
                    حدث خطأ أثناء جلب الجدول الأسبوعي. يرجى المحاولة مرة أخرى.
                  </p>
                  <Button
                    onClick={handleRefresh}
                    disabled={!isOnline || isRefreshing}
                    className="btn-purple"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ml-2 ${isRefreshing ? "animate-spin" : ""}`}
                    />
                    إعادة المحاولة
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Schedule Content */}
        {!isLoading && !error && scheduleDays && (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-foreground">
                  {DAYS.find((d) => d.key === selectedDay)?.ar}
                </h2>
                {selectedDay === todayKey && (
                  <Badge
                    className="text-xs"
                    style={{
                      background: "oklch(0.45 0.22 295 / 0.2)",
                      color: "oklch(0.62 0.30 300)",
                      border: "1px solid oklch(0.45 0.22 295 / 0.3)",
                    }}
                  >
                    اليوم
                  </Badge>
                )}
              </div>
              <span className="text-xs text-muted-foreground">
                {filteredEntries.length} أنمي
              </span>
            </div>

            {filteredEntries.length > 0 ? (
              <div className="space-y-3">
                {filteredEntries.map((anime) => (
                  <AnimeScheduleCard
                    key={anime.mal_id}
                    anime={anime}
                    onNavigateToDetail={onNavigateToDetail}
                    isToday={selectedDay === todayKey}
                  />
                ))}
              </div>
            ) : (
              <Card className="border-border/40">
                <CardContent className="p-8">
                  <div className="flex flex-col items-center gap-3 text-center">
                    <Calendar className="h-10 w-10 text-muted-foreground/50" />
                    <div>
                      <h3 className="font-semibold text-base mb-1">
                        لا توجد حلقات
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        {search
                          ? "لا توجد نتائج لبحثك"
                          : `لا توجد حلقات مجدولة ليوم ${DAYS.find((d) => d.key === selectedDay)?.ar}`}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        <div className="text-center pt-2 pb-4">
          <p className="text-xs text-muted-foreground/60">
            البيانات مقدمة من{" "}
            <a
              href="https://jikan.moe"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              style={{ color: "oklch(0.62 0.30 300)" }}
            >
              Jikan API
            </a>{" "}
            (MyAnimeList)
          </p>
        </div>
      </div>
    </div>
  );
}

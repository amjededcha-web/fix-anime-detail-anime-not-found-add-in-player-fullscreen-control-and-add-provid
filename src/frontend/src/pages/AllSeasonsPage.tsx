import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Calendar, Filter, RotateCcw } from "lucide-react";
import { useState } from "react";
import { normalizeStatus } from "../components/AnimeStatusBadge";
import AnimeStatusFilter from "../components/AnimeStatusFilter";
import type { StatusFilter } from "../components/AnimeStatusFilter";
import MobileTopBar from "../components/MobileTopBar";
import { useLiveChartSeasons } from "../hooks/useLiveChartSeasons";

interface AllSeasonsPageProps {
  onBack: () => void;
}

export default function AllSeasonsPage({ onBack }: AllSeasonsPageProps) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedSeason, setSelectedSeason] = useState("شتاء");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const {
    data: animeList = [],
    isLoading,
    isError,
    refetch,
  } = useLiveChartSeasons(
    selectedYear,
    selectedSeason,
    statusFilter === "all" ? "all" : statusFilter,
  );

  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);
  const seasons = ["شتاء", "ربيع", "صيف", "خريف"];

  // Client-side status filtering as a fallback
  const filteredAnime =
    statusFilter === "all"
      ? animeList
      : animeList.filter(
          (anime: { status?: string }) =>
            normalizeStatus(anime.status || "") === statusFilter,
        );

  return (
    <div className="min-h-screen bg-background">
      <MobileTopBar title="جميع المواسم" showBack onBack={onBack} />

      <div className="container mx-auto px-4 py-8 pt-20">
        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-right flex items-center gap-2">
              <Filter className="h-5 w-5" />
              التصفية
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="text-sm font-medium text-right block">
                  السنة
                </span>
                <Select
                  value={selectedYear.toString()}
                  onValueChange={(v) => setSelectedYear(Number.parseInt(v))}
                >
                  <SelectTrigger className="text-right">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <span className="text-sm font-medium text-right block">
                  الموسم
                </span>
                <Select
                  value={selectedSeason}
                  onValueChange={setSelectedSeason}
                >
                  <SelectTrigger className="text-right">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {seasons.map((season) => (
                      <SelectItem key={season} value={season}>
                        {season}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Status filter bar */}
            <div className="space-y-2">
              <span className="text-sm font-medium text-right block">
                الحالة
              </span>
              <AnimeStatusFilter
                value={statusFilter}
                onChange={setStatusFilter}
              />
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
              <Skeleton key={i} className="aspect-[3/4] rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-right">
              فشل تحميل بيانات الموسم. قد يكون هناك مشكلة في الاتصال أو تغيير في
              مصدر البيانات.
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                className="mt-2 gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                إعادة المحاولة
              </Button>
            </AlertDescription>
          </Alert>
        ) : filteredAnime.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              {statusFilter !== "all"
                ? "لا توجد أنميات بهذه الحالة لهذا الموسم"
                : "لا توجد أنميات متاحة لهذا الموسم"}
            </p>
            {statusFilter !== "all" && (
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className="mt-3 text-sm text-primary hover:text-primary/80 transition-colors"
              >
                إزالة فلتر الحالة
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredAnime.map((anime: any, index: number) => (
              <Card
                // biome-ignore lint/suspicious/noArrayIndexKey: anime have no stable local ID
                key={index}
                className="overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="aspect-[3/4] relative bg-muted">
                  {anime.imageUrl ? (
                    <img
                      src={anime.imageUrl}
                      alt={anime.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Calendar className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <CardContent className="p-3">
                  <h3 className="font-medium text-sm line-clamp-2 text-right mb-1">
                    {anime.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    {anime.episodeCount && (
                      <span>{anime.episodeCount} حلقة</span>
                    )}
                    <span className="text-right">{anime.status}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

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
import { Filter, RefreshCw, Sparkles, X } from "lucide-react";
import { useState } from "react";
import type { AnimeData } from "../hooks/useQueries";
import { useRecommendations } from "../hooks/useRecommendations";
import { translateGenre } from "../utils/genreTranslations";
import {
  filterRecommendations,
  getAvailableGenres,
  getAvailableSeasons,
  getAvailableYears,
} from "../utils/recommendations";
import AnimeCard from "./AnimeCard";

interface UnifiedRecommendationsSectionProps {
  onNavigateToDetail: (animeId: string) => void;
}

// RecommendedAnime must be compatible with AnimeData for AnimeCard
type RecommendedAnime = AnimeData;

const SEASON_TRANSLATIONS: Record<string, string> = {
  winter: "شتاء",
  spring: "ربيع",
  summer: "صيف",
  fall: "خريف",
};

export default function UnifiedRecommendationsSection({
  onNavigateToDetail,
}: UnifiedRecommendationsSectionProps) {
  const {
    data: recommendations = [],
    isLoading,
    isError,
    refetch,
  } = useRecommendations();
  const [selectedGenre, setSelectedGenre] = useState<string | undefined>();
  const [selectedYear, setSelectedYear] = useState<number | undefined>();
  const [selectedSeason, setSelectedSeason] = useState<string | undefined>();

  const availableGenres = getAvailableGenres(recommendations);
  const availableYears = getAvailableYears(recommendations);
  const availableSeasons = getAvailableSeasons(recommendations);

  const filteredRecommendations = filterRecommendations(recommendations, {
    genre: selectedGenre,
    year: selectedYear,
    season: selectedSeason,
  }) as RecommendedAnime[];

  const handleClearFilters = () => {
    setSelectedGenre(undefined);
    setSelectedYear(undefined);
    setSelectedSeason(undefined);
  };

  const hasActiveFilters = selectedGenre || selectedYear || selectedSeason;

  if (isLoading) {
    return (
      <Card className="shadow-lg bg-card/80">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-cairo">
            <Sparkles className="h-5 w-5 text-primary" />
            اقتراحات مخصصة لك
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholder
              <Skeleton key={i} className="aspect-[2/3] rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="shadow-lg bg-card/80">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-cairo">
            <Sparkles className="h-5 w-5 text-primary" />
            اقتراحات مخصصة لك
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 space-y-4">
            <p className="text-muted-foreground font-cairo">
              حدث خطأ أثناء تحميل الاقتراحات.
            </p>
            <Button
              onClick={() => refetch()}
              variant="outline"
              className="gap-2 font-cairo"
            >
              <RefreshCw className="h-4 w-4" />
              إعادة المحاولة
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg bg-card/80">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-cairo">
            <Sparkles className="h-5 w-5 text-primary" />
            اقتراحات مخصصة لك
          </span>
          <span className="text-sm text-muted-foreground font-normal font-cairo">
            {filteredRecommendations.length} أنمي
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-wrap gap-2 items-center" dir="rtl">
          <Filter className="h-4 w-4 text-muted-foreground" />

          <Select value={selectedGenre} onValueChange={setSelectedGenre}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="التصنيف" />
            </SelectTrigger>
            <SelectContent>
              {availableGenres.map((genre) => (
                <SelectItem key={genre} value={genre}>
                  {translateGenre(genre)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={selectedYear?.toString()}
            onValueChange={(val) =>
              setSelectedYear(val ? Number.parseInt(val) : undefined)
            }
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="السنة" />
            </SelectTrigger>
            <SelectContent>
              {availableYears.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {availableSeasons.length > 0 && (
            <Select value={selectedSeason} onValueChange={setSelectedSeason}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="الموسم" />
              </SelectTrigger>
              <SelectContent>
                {availableSeasons.map((season) => (
                  <SelectItem key={season} value={season}>
                    {SEASON_TRANSLATIONS[season.toLowerCase()] || season}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="gap-1 text-xs font-cairo"
            >
              <X className="h-3 w-3" />
              مسح الفلاتر
            </Button>
          )}
        </div>

        {/* Results */}
        {filteredRecommendations.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground font-cairo">
            لا توجد نتائج تطابق الفلاتر المحددة
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredRecommendations
              .slice(0, 8)
              .map((anime: RecommendedAnime) => (
                <AnimeCard
                  key={anime.mal_id}
                  anime={anime}
                  onNavigateToDetail={onNavigateToDetail}
                />
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

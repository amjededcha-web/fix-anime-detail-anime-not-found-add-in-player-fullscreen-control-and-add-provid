import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { useUpcoming } from "../hooks/useUpcoming";
import QueryErrorState from "./QueryErrorState";

interface UpcomingSectionProps {
  onNavigateToDetail: (animeId: string) => void;
}

export default function UpcomingSection({
  onNavigateToDetail: _onNavigateToDetail,
}: UpcomingSectionProps) {
  const { data: upcoming, isLoading, isError, refetch } = useUpcoming();
  const [, setTick] = useState(0);

  // Update countdown every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const formatCountdown = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days} ${days === 1 ? "يوم" : "أيام"}`;
    }
    if (hours > 0) {
      return `${hours} ${hours === 1 ? "ساعة" : "ساعات"}`;
    }
    if (minutes > 0) {
      return `${minutes} ${minutes === 1 ? "دقيقة" : "دقائق"}`;
    }
    return "قريباً";
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-anime-primary" />
            قريباً
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-anime-primary" />
            قريباً
          </CardTitle>
        </CardHeader>
        <CardContent>
          <QueryErrorState
            message="فشل تحميل الأنميات القادمة"
            onRetry={() => refetch()}
          />
        </CardContent>
      </Card>
    );
  }

  if (upcoming.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-anime-primary" />
            قريباً
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 space-y-4">
            <p className="text-muted-foreground">لا توجد أنميات قادمة حالياً</p>
            <Button
              onClick={() => refetch()}
              variant="outline"
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              تحديث
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-anime-primary" />
            قريباً
          </span>
          <Button
            onClick={() => refetch()}
            variant="ghost"
            size="sm"
            className="gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            تحديث
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {upcoming.map((anime) => {
            const imageUrl =
              anime.images?.webp?.image_url ||
              anime.images?.jpg?.large_image_url ||
              anime.images?.jpg?.image_url ||
              "/assets/generated/anime-poster-placeholder.dim_300x400.png";

            return (
              <div
                key={anime.mal_id}
                className="flex gap-4 p-4 rounded-lg bg-card border hover:bg-accent/50 transition-colors cursor-pointer"
              >
                <img
                  src={imageUrl}
                  alt={anime.title}
                  className="w-16 h-24 object-cover rounded flex-shrink-0"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src =
                      "/assets/generated/anime-poster-placeholder.dim_300x400.png";
                  }}
                />
                <div className="flex-1 space-y-1 min-w-0">
                  <h3 className="font-semibold line-clamp-2 text-sm">
                    {anime.title}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 flex-shrink-0" />
                    <span>{formatCountdown(anime.timeUntilAir)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {anime.dayAr}
                    {anime.broadcast?.time ? ` - ${anime.broadcast.time}` : ""}
                  </p>
                  {anime.studios?.[0]?.name && (
                    <p className="text-xs text-muted-foreground truncate">
                      {anime.studios[0].name}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

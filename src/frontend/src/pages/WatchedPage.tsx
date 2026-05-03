import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, LogIn, Play } from "lucide-react";
import { useMemo } from "react";
import { useAuthActions } from "../hooks/useAuthActions";
import { useFetchAnimeById } from "../hooks/useQueries";
import { useGetWatchedEpisodes } from "../hooks/useWatchedEpisodes";

interface WatchedPageProps {
  onNavigateToDetail: (animeId: string) => void;
}

export default function WatchedPage({ onNavigateToDetail }: WatchedPageProps) {
  const { isAuthenticated, handleLogin } = useAuthActions();
  const { data: watchedEpisodes = [], isLoading } = useGetWatchedEpisodes();

  const groupedByAnime = useMemo(() => {
    return watchedEpisodes.reduce(
      (acc, episodeId) => {
        const animeId = episodeId.split(":")[0] || episodeId;
        if (!acc[animeId]) {
          acc[animeId] = [];
        }
        acc[animeId].push(episodeId);
        return acc;
      },
      {} as Record<string, string[]>,
    );
  }, [watchedEpisodes]);

  if (!isAuthenticated) {
    return (
      <div className="container py-16" dir="rtl">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Eye className="h-12 w-12 text-primary" />
          </div>
          <div className="space-y-3">
            <h2 className="text-3xl font-bold font-cairo">سجل المشاهدة</h2>
            <p className="text-muted-foreground text-lg font-cairo">
              سجل الدخول لمشاهدة قائمة الحلقات التي شاهدتها
            </p>
          </div>
          <Button
            onClick={handleLogin}
            size="lg"
            className="gap-2 hover:scale-105 transition-transform font-cairo"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.85 0.14 75), oklch(0.65 0.16 65))",
              color: "oklch(0.08 0.005 240)",
            }}
          >
            <LogIn className="h-5 w-5" />
            <span>تسجيل الدخول</span>
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container py-8 space-y-4" dir="rtl">
        <Skeleton className="h-12 w-64" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholder
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (watchedEpisodes.length === 0) {
    return (
      <div className="container py-16" dir="rtl">
        <div className="max-w-md mx-auto text-center space-y-6">
          <img
            src="/assets/generated/empty-state.dim_400x300.png"
            alt="لا توجد حلقات"
            className="w-48 h-36 object-contain mx-auto opacity-70"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Eye className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold font-cairo">
            لم تشاهد أي حلقات بعد
          </h2>
          <p className="text-muted-foreground font-cairo">
            ابدأ بمشاهدة الحلقات وستظهر هنا تلقائياً
          </p>
          <Button
            onClick={() => onNavigateToDetail("")}
            className="font-cairo"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.85 0.14 75), oklch(0.65 0.16 65))",
              color: "oklch(0.08 0.005 240)",
            }}
          >
            ابدأ المشاهدة
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-8" dir="rtl">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <h1
            className="text-4xl font-bold font-cairo"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.85 0.14 75), oklch(0.65 0.16 65))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            الحلقات المشاهدة
          </h1>
          <span
            className="text-sm font-bold px-3 py-1 rounded-full font-cairo"
            style={{
              background: "oklch(0.75 0.14 75 / 0.15)",
              color: "oklch(0.85 0.14 75)",
              border: "1px solid oklch(0.75 0.14 75 / 0.3)",
            }}
          >
            {watchedEpisodes.length}
          </span>
        </div>
        <p className="text-muted-foreground font-cairo">
          {watchedEpisodes.length} حلقة مشاهدة من{" "}
          {Object.keys(groupedByAnime).length} أنمي
        </p>
      </div>

      <div className="space-y-4">
        {Object.entries(groupedByAnime).map(([animeId, episodes]) => (
          <WatchedAnimeCard
            key={animeId}
            animeId={animeId}
            episodeCount={episodes.length}
            onNavigateToDetail={onNavigateToDetail}
          />
        ))}
      </div>
    </div>
  );
}

function WatchedAnimeCard({
  animeId,
  episodeCount,
  onNavigateToDetail,
}: {
  animeId: string;
  episodeCount: number;
  onNavigateToDetail: (animeId: string) => void;
}) {
  const { data: anime, isLoading } = useFetchAnimeById(animeId);

  if (isLoading) {
    return <Skeleton className="h-32 w-full" />;
  }

  if (!anime) {
    return null;
  }

  return (
    <Card
      className="hover:shadow-lg transition-all cursor-pointer hover:scale-[1.01] bg-card/80 border-border/50 hover:border-primary/30"
      onClick={() => onNavigateToDetail(animeId)}
    >
      <CardContent className="p-4">
        <div className="flex gap-4 items-center" dir="rtl">
          <img
            src={anime.images.jpg.image_url}
            alt={anime.title}
            className="w-20 h-28 object-cover rounded-lg flex-shrink-0"
            onError={(e) => {
              e.currentTarget.src =
                "/assets/generated/anime-poster-placeholder.dim_300x400.png";
            }}
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg line-clamp-2 font-cairo">
              {anime.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1 font-cairo">
              {episodeCount} حلقة مشاهدة
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button
                size="sm"
                className="gap-2 font-cairo"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.85 0.14 75), oklch(0.65 0.16 65))",
                  color: "oklch(0.08 0.005 240)",
                }}
              >
                <Play className="h-4 w-4" />
                <span>متابعة المشاهدة</span>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

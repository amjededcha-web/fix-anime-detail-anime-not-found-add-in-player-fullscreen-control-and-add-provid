import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, Heart, Play } from "lucide-react";
import MobileTopBar from "../components/MobileTopBar";
import WatchStatisticsCard from "../components/WatchStatisticsCard";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useOfficeData } from "../hooks/useOfficeData";

interface OfficePageProps {
  onBack: () => void;
  onNavigateToDetail: (animeId: string) => void;
}

export default function OfficePage({
  onBack,
  onNavigateToDetail,
}: OfficePageProps) {
  const { identity } = useInternetIdentity();
  const {
    continueWatching,
    favorites,
    watched,
    isLoadingContinue,
    isLoadingFavorites,
    isLoadingWatched,
  } = useOfficeData();

  const isAuthenticated = !!identity;
  const _isLoading =
    isLoadingContinue || isLoadingFavorites || isLoadingWatched;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-purple-950/20 to-black pb-20">
        <MobileTopBar title="المكتب" onBack={onBack} />
        <div className="px-4 pt-20">
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              يجب تسجيل الدخول للوصول إلى المكتب
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-purple-950/20 to-black pb-20">
      <MobileTopBar title="المكتب" onBack={onBack} />

      <div className="px-4 pt-20 space-y-6">
        {/* Watch Statistics */}
        <WatchStatisticsCard />

        {/* Continue Watching */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="h-5 w-5 text-anime-primary" />
              متابعة المشاهدة
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingContinue ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : !continueWatching || continueWatching.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                لا توجد حلقات قيد المشاهدة
              </p>
            ) : (
              <div className="space-y-2">
                {continueWatching.slice(0, 5).map((position) => (
                  <button
                    type="button"
                    key={`${position.animeId}-${position.episodeId}`}
                    onClick={() => onNavigateToDetail(position.animeId)}
                    className="w-full p-3 rounded-lg bg-accent/50 hover:bg-accent transition-colors text-right"
                  >
                    <p className="font-medium">{position.animeId}</p>
                    <p className="text-sm text-muted-foreground">
                      الحلقة {position.episodeId}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Favorites Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-anime-primary" />
              المفضلة ({favorites?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!favorites || favorites.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                لا توجد أنميات في المفضلة
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                لديك {favorites.length} أنمي في قائمة المفضلة
              </p>
            )}
          </CardContent>
        </Card>

        {/* Watched Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-anime-primary" />
              المشاهدة ({watched?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!watched || watched.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                لم تشاهد أي حلقات بعد
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                شاهدت {watched.length} حلقة
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  ChevronLeft,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import MobileTopBar from "../components/MobileTopBar";
import { useAnimeNews } from "../hooks/useAnimeNews";
import { useOnlineStatus } from "../hooks/useOnlineStatus";

interface NewsPageProps {
  onNavigateToDetail: (animeId: string) => void;
  onOpenArticle: (url: string, title: string) => void;
}

export default function NewsPage({
  onNavigateToDetail: _onNavigateToDetail,
  onOpenArticle,
}: NewsPageProps) {
  const { data: news, isLoading, error, refetch, isFetching } = useAnimeNews();
  const { isOnline } = useOnlineStatus();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!isOnline) {
      toast.error("لا يوجد اتصال بالإنترنت");
      return;
    }
    if (isRefreshing || isFetching) return;
    setIsRefreshing(true);
    try {
      await refetch();
      toast.success("تم تحديث الأخبار");
    } catch {
      toast.error("فشل تحديث الأخبار");
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <MobileTopBar
        title="أخبار الأنمي"
        rightActions={
          <button
            type="button"
            onClick={handleRefresh}
            className="p-2 rounded-xl text-muted-foreground hover:text-accent hover:bg-primary/10 transition-all duration-200"
            title="تحديث"
          >
            {isRefreshing || isFetching ? (
              <RefreshCw className="h-5 w-5 animate-spin" />
            ) : (
              <RefreshCw className="h-5 w-5" />
            )}
          </button>
        }
      />

      <div className="container max-w-4xl py-6 px-4 space-y-4">
        {!isOnline && (
          <Card className="border-destructive/50 bg-destructive/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <WifiOff className="h-5 w-5 text-destructive" />
                <p className="text-sm text-destructive">
                  لا يوجد اتصال بالإنترنت. يرجى التحقق من الاتصال وإعادة
                  المحاولة.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading && (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholder
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <Skeleton className="w-24 h-24 rounded-lg flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {error && !isLoading && (
          <Card className="border-destructive/50">
            <CardContent className="p-6">
              <div className="flex flex-col items-center gap-4 text-center">
                <AlertCircle className="h-12 w-12 text-destructive" />
                <div>
                  <h3 className="font-bold text-lg mb-2">فشل تحميل الأخبار</h3>
                  <p className="text-muted-foreground mb-4">
                    حدث خطأ أثناء جلب الأخبار. يرجى المحاولة مرة أخرى.
                  </p>
                  <Button onClick={handleRefresh} disabled={!isOnline}>
                    <RefreshCw className="h-4 w-4 ml-2" />
                    إعادة المحاولة
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {!isLoading && !error && news && news.length > 0 && (
          <div className="space-y-4">
            {news.map((item, index) => (
              <Card
                // biome-ignore lint/suspicious/noArrayIndexKey: news items have no stable ID
                key={index}
                className="hover:border-primary/50 transition-colors cursor-pointer hover-purple-glow"
                onClick={() =>
                  item.link && onOpenArticle(item.link, item.title)
                }
              >
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-24 h-24 rounded-lg object-cover flex-shrink-0"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                    <div className="flex-1 space-y-2">
                      <h3 className="font-bold text-lg leading-tight line-clamp-2">
                        {item.title}
                      </h3>
                      {item.summary && (
                        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                          {item.summary}
                        </p>
                      )}
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-muted-foreground">
                          {item.source}
                        </span>
                        {item.link && (
                          <div
                            className="flex items-center gap-1 text-xs"
                            style={{ color: "oklch(0.62 0.30 300)" }}
                          >
                            <span>اقرأ المزيد</span>
                            <ChevronLeft className="h-3 w-3" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && !error && news && news.length === 0 && (
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col items-center gap-4 text-center">
                <Wifi className="h-12 w-12 text-muted-foreground" />
                <div>
                  <h3 className="font-bold text-lg mb-2">
                    لا توجد أخبار متاحة
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    لم نتمكن من العثور على أخبار حالياً.
                  </p>
                  <Button onClick={handleRefresh} disabled={!isOnline}>
                    <RefreshCw className="h-4 w-4 ml-2" />
                    تحديث
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

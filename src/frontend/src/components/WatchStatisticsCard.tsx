import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Eye, TrendingUp } from "lucide-react";
import { useWatchStatistics } from "../hooks/useWatchStatistics";
import QueryErrorState from "./QueryErrorState";

export default function WatchStatisticsCard() {
  const { data: stats, isLoading, isError, refetch } = useWatchStatistics();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>إحصائيات المشاهدة</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-16" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>إحصائيات المشاهدة</CardTitle>
        </CardHeader>
        <CardContent>
          <QueryErrorState
            message="فشل تحميل الإحصائيات"
            onRetry={() => refetch()}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>إحصائيات المشاهدة</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10">
            <TrendingUp className="h-6 w-6 text-blue-500" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">أنمي بدأت مشاهدته</p>
            <p className="text-2xl font-bold">
              {stats?.startedAnimeCount || 0}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
            <CheckCircle2 className="h-6 w-6 text-green-500" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">أنمي أكملت مشاهدته</p>
            <p className="text-2xl font-bold">
              {stats?.completedAnimeCount || 0}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/10">
            <Eye className="h-6 w-6 text-purple-500" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">
              إجمالي الحلقات المشاهدة
            </p>
            <p className="text-2xl font-bold">
              {stats?.totalWatchedEpisodes || 0}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

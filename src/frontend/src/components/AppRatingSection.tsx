import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetRatingStats, useSubmitRating } from "../hooks/useRatings";

export default function AppRatingSection() {
  const { identity } = useInternetIdentity();
  const { data: stats, isLoading, isError, refetch } = useGetRatingStats();
  const submitRating = useSubmitRating();
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);

  const isAuthenticated = !!identity;

  const handleRatingClick = async (rating: number) => {
    if (!isAuthenticated) {
      toast.error("يجب تسجيل الدخول لتقييم التطبيق");
      return;
    }

    try {
      const result = await submitRating.mutateAsync(rating);
      if (result.previousRating) {
        toast.success(
          `تم تحديث تقييمك من ${result.previousRating} إلى ${rating} نجوم`,
        );
      } else {
        toast.success(`شكراً لتقييمك! (${rating} نجوم)`);
      }
    } catch (error: any) {
      const message = error?.message || "فشل إرسال التقييم";
      toast.error(message);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>تقييم التطبيق</CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>تقييم التطبيق</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">
            حدث خطأ أثناء تحميل التقييمات
          </p>
          <Button
            onClick={() => refetch()}
            variant="outline"
            className="w-full"
          >
            إعادة المحاولة
          </Button>
        </CardContent>
      </Card>
    );
  }

  const average = stats?.average || 0;
  const count = Number(stats?.count || 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>تقييم التطبيق</CardTitle>
        <CardDescription>
          ساعدنا في تحسين التطبيق من خلال تقييمك
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Display Average Rating */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="text-4xl font-bold">{average.toFixed(1)}</span>
            <Star className="h-8 w-8 fill-yellow-400 text-yellow-400" />
          </div>
          <p className="text-sm text-muted-foreground">
            بناءً على {count} {count === 1 ? "تقييم" : "تقييمات"}
          </p>
        </div>

        {/* Rating Input */}
        {isAuthenticated && (
          <div className="space-y-3">
            <p className="text-sm font-medium text-center">قيّم التطبيق</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => handleRatingClick(star)}
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(null)}
                  disabled={submitRating.isPending}
                  className="transition-transform hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Star
                    className={`h-8 w-8 ${
                      (hoveredStar !== null && star <= hoveredStar) ||
                      submitRating.isPending
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
            </div>
            {submitRating.isPending && (
              <p className="text-xs text-center text-muted-foreground">
                جاري إرسال التقييم...
              </p>
            )}
          </div>
        )}

        {!isAuthenticated && (
          <p className="text-sm text-center text-muted-foreground">
            يجب تسجيل الدخول لتقييم التطبيق
          </p>
        )}
      </CardContent>
    </Card>
  );
}

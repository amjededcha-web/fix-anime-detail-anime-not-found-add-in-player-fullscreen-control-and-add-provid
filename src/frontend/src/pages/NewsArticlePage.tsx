import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, ExternalLink, RefreshCw, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import MobileTopBar from "../components/MobileTopBar";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { fetchArticleContent } from "../utils/articleReader";

interface NewsArticlePageProps {
  url: string;
  title: string;
  onBack: () => void;
}

export default function NewsArticlePage({
  url,
  title,
  onBack,
}: NewsArticlePageProps) {
  const { isOnline } = useOnlineStatus();
  const [content, setContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadArticle = async () => {
    if (!isOnline) {
      setError("لا يوجد اتصال بالإنترنت");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const articleContent = await fetchArticleContent(url);
      setContent(articleContent);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "فشل تحميل المقال";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: loadArticle is stable within effect scope
  useEffect(() => {
    loadArticle();
  }, [url]);

  const handleOpenExternal = () => {
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-background">
      <MobileTopBar
        title={title.length > 30 ? `${title.slice(0, 30)}...` : title}
        showBack
        onBack={onBack}
        rightActions={
          <button
            type="button"
            onClick={handleOpenExternal}
            className="p-2 rounded-xl text-muted-foreground hover:text-accent hover:bg-primary/10 transition-all duration-200"
            title="فتح في متصفح"
          >
            <ExternalLink className="h-5 w-5" />
          </button>
        }
      />

      <div className="container max-w-4xl py-6 px-4">
        {!isOnline && (
          <Card className="border-destructive/50 bg-destructive/10 mb-4">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <WifiOff className="h-5 w-5 text-destructive" />
                <p className="text-sm text-destructive">
                  لا يوجد اتصال بالإنترنت.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading && (
          <Card>
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        )}

        {error && !isLoading && (
          <Card className="border-destructive/50">
            <CardContent className="p-6">
              <div className="flex flex-col items-center gap-4 text-center">
                <AlertCircle className="h-12 w-12 text-destructive" />
                <div>
                  <h3 className="font-bold text-lg mb-2">فشل تحميل المقال</h3>
                  <p className="text-muted-foreground mb-4">{error}</p>
                  <div className="flex gap-2">
                    <Button onClick={loadArticle} disabled={!isOnline}>
                      <RefreshCw className="h-4 w-4 ml-2" />
                      إعادة المحاولة
                    </Button>
                    <Button variant="outline" onClick={handleOpenExternal}>
                      <ExternalLink className="h-4 w-4 ml-2" />
                      فتح في متصفح
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {content && !isLoading && !error && (
          <Card>
            <CardContent className="p-6">
              <article
                className="prose prose-invert max-w-none prose-headings:text-foreground prose-p:text-foreground prose-a:text-accent prose-strong:text-foreground prose-img:rounded-lg"
                // biome-ignore lint/security/noDangerouslySetInnerHtml: content is sanitized by articleReader
                dangerouslySetInnerHTML={{ __html: content }}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

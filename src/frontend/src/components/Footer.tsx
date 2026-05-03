import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Heart } from "lucide-react";
import React from "react";
import { SiAndroid, SiApple } from "react-icons/si";
import { useGetDownloadLinks } from "../hooks/useSettings";

export default function Footer() {
  const { data: downloadLinks } = useGetDownloadLinks();

  const defaultLinks = {
    android: "https://www.upload-apk.com/ar/ieS3aYEpK7px6oM",
    ios: "https://www.mediafire.com/file/vvjlwkvuticq23a/One+Anime+AR.ipa/file",
  };

  const androidLink = downloadLinks?.apk || defaultLinks.android;
  const iosLink = downloadLinks?.ipa || defaultLinks.ios;

  const handleDownload = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const appIdentifier = encodeURIComponent(
    typeof window !== "undefined" ? window.location.hostname : "unknown-app",
  );

  return (
    <footer
      className="border-t border-border/40 bg-card/50 backdrop-blur-xl"
      dir="rtl"
    >
      <div className="container py-10">
        {/* Download Section */}
        <Card className="mb-8 shadow-lg border-primary/20 bg-card/80">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2 justify-center font-cairo">
              <Download className="h-5 w-5 text-primary" />
              حمّل التطبيق الآن
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                size="lg"
                className="w-full sm:w-auto gap-3 text-base shadow-lg hover:scale-105 transition-transform font-cairo purple-glow-sm"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.40 0.20 293), oklch(0.55 0.26 298))",
                  color: "white",
                  boxShadow: "0 4px 15px oklch(0.55 0.26 298 / 0.3)",
                }}
                onClick={() => handleDownload(androidLink)}
              >
                <SiAndroid className="h-5 w-5" />
                تحميل للأندرويد
              </Button>
              <Button
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto gap-3 text-base shadow-lg hover:scale-105 transition-transform font-cairo"
                onClick={() => handleDownload(iosLink)}
              >
                <SiApple className="h-5 w-5" />
                تحميل للآيفون
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Attribution */}
        <div className="text-center space-y-3">
          <p className="text-sm text-muted-foreground font-cairo">
            © {new Date().getFullYear()} ZenxAnime. جميع الحقوق محفوظة.
          </p>

          <p className="text-sm text-muted-foreground flex items-center justify-center gap-2 font-cairo">
            صُنع بـ{" "}
            <Heart
              className="h-4 w-4 fill-current"
              style={{ color: "oklch(0.62 0.30 300)" }}
            />{" "}
            باستخدام{" "}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appIdentifier}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline font-medium"
              style={{ color: "oklch(0.62 0.30 300)" }}
            >
              caffeine.ai
            </a>
          </p>

          <p className="text-xs text-muted-foreground font-cairo">
            بيانات الأنمي مقدمة من Jikan API (MyAnimeList)
          </p>
        </div>
      </div>
    </footer>
  );
}

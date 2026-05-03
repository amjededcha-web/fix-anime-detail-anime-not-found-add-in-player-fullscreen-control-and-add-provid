import AppRatingSection from "../components/AppRatingSection";
import MobileTopBar from "../components/MobileTopBar";

interface AboutPageProps {
  onBack: () => void;
}

export default function AboutPage({ onBack }: AboutPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-purple-950/20 to-black pb-20">
      <MobileTopBar title="حول التطبيق" onBack={onBack} />

      <div className="px-4 pt-20 space-y-8">
        <div className="flex flex-col items-center gap-6">
          <img
            src="/assets/generated/developer-logo-transparent.dim_512x512.png"
            alt="Developer Logo"
            className="h-32 w-32 object-contain"
          />
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold">ZanxAnime</h1>
            <p className="text-muted-foreground">منصة الأنمي العربية الأولى</p>
          </div>
        </div>

        <div className="space-y-4 text-center">
          <div>
            <h2 className="text-xl font-semibold mb-2">المطور</h2>
            <p className="text-lg text-anime-primary">Luffy1071</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">المساعدون</h2>
            <div className="space-y-1">
              <p className="text-muted-foreground">Anas</p>
              <p className="text-muted-foreground">Caffeine.ai</p>
            </div>
          </div>
        </div>

        <AppRatingSection />

        <div className="text-center text-sm text-muted-foreground space-y-2">
          <p>© {new Date().getFullYear()} ZanxAnime</p>
          <p>جميع الحقوق محفوظة</p>
        </div>
      </div>
    </div>
  );
}

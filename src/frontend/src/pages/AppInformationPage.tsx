import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Code, Heart, Info, Sparkles } from "lucide-react";
import MobileTopBar from "../components/MobileTopBar";

interface AppInformationPageProps {
  onBack: () => void;
}

export default function AppInformationPage({
  onBack,
}: AppInformationPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <MobileTopBar title="معلومات التطبيق" showBack onBack={onBack} />

      <ScrollArea className="h-[calc(100vh-4rem)]">
        <div className="container max-w-3xl py-6 px-4 space-y-6">
          <div className="flex items-center gap-3 mb-4">
            <Info className="h-8 w-8 text-anime-primary" />
            <h1 className="text-3xl font-bold">معلومات التطبيق</h1>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="flex flex-col items-center gap-4 py-6">
                <div className="relative">
                  <img
                    src="/assets/generated/one-anime-logo-transparent.dim_256x256.png"
                    alt="ZanxAnime"
                    className="h-24 w-24"
                  />
                  <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-anime-primary animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-l from-anime-primary via-anime-secondary to-anime-accent bg-clip-text text-transparent">
                  ZanxAnime
                </h2>
                <p className="text-muted-foreground text-center">
                  منصتك المفضلة لاكتشاف ومتابعة الأنمي
                </p>
              </div>

              <section className="space-y-3">
                <h3 className="text-xl font-bold text-anime-primary">
                  الإصدار
                </h3>
                <p className="text-muted-foreground">
                  <strong>الإصدار:</strong> 1.0.0
                </p>
                <p className="text-muted-foreground">
                  <strong>تاريخ الإصدار:</strong> فبراير 2026
                </p>
              </section>

              <section className="space-y-3">
                <h3 className="text-xl font-bold text-anime-primary">
                  عن التطبيق
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  ZanxAnime هو تطبيق مجاني يوفر لك تجربة شاملة لاكتشاف ومتابعة
                  الأنمي المفضل لديك. نقدم معلومات شاملة عن آلاف الأنميات، مع
                  إمكانية إنشاء قوائم مفضلة وتتبع الحلقات المشاهدة.
                </p>
              </section>

              <section className="space-y-3">
                <h3 className="text-xl font-bold text-anime-primary">
                  المميزات الرئيسية
                </h3>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>تصفح آلاف الأنميات من قواعد بيانات عالمية</li>
                  <li>بحث متقدم حسب النوع والتقييم</li>
                  <li>قوائم مفضلة شخصية</li>
                  <li>تتبع الحلقات المشاهدة</li>
                  <li>تفاصيل الشخصيات والمفضلة</li>
                  <li>مساعد ذكي للاقتراحات</li>
                  <li>تقييمات وتعليقات المستخدمين</li>
                  <li>أخبار الأنمي المحدثة</li>
                  <li>واجهة عربية كاملة</li>
                  <li>تصميم عصري وسهل الاستخدام</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h3 className="text-xl font-bold text-anime-primary">
                  التقنيات المستخدمة
                </h3>
                <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                  <Code className="h-5 w-5 text-anime-primary mt-0.5" />
                  <div className="space-y-2">
                    <p className="text-muted-foreground">
                      <strong>Frontend:</strong> React + TypeScript + Tailwind
                      CSS
                    </p>
                    <p className="text-muted-foreground">
                      <strong>Backend:</strong> Internet Computer (Motoko)
                    </p>
                    <p className="text-muted-foreground">
                      <strong>المصادقة:</strong> Internet Identity
                    </p>
                    <p className="text-muted-foreground">
                      <strong>APIs:</strong> Jikan (MyAnimeList) + AniList
                    </p>
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-xl font-bold text-anime-primary">
                  الخصوصية والأمان
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  نحن نهتم بخصوصيتك. التطبيق يستخدم تقنية blockchain الآمنة من
                  Internet Computer، ولا يخزن كلمات مرور، ويجمع الحد الأدنى من
                  البيانات. راجع سياسة الخصوصية للمزيد من التفاصيل.
                </p>
              </section>

              <section className="space-y-3">
                <h3 className="text-xl font-bold text-anime-primary">
                  الدعم والتطوير
                </h3>
                <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                  <Heart className="h-5 w-5 text-red-500 mt-0.5" />
                  <p className="text-muted-foreground leading-relaxed">
                    تم تطوير هذا التطبيق بحب وشغف لمجتمع الأنمي العربي. نحن نعمل
                    باستمرار على تحسين التطبيق وإضافة مميزات جديدة.
                  </p>
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-xl font-bold text-anime-primary">
                  الشكر والتقدير
                </h3>
                <p className="text-muted-foreground leading-relaxed">نشكر:</p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>MyAnimeList و Jikan API على قاعدة البيانات الشاملة</li>
                  <li>AniList على API المفتوح والمرن</li>
                  <li>مجتمع Internet Computer على البنية التحتية الآمنة</li>
                  <li>جميع مستخدمينا الأوفياء على دعمهم المستمر</li>
                </ul>
              </section>

              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground text-center">
                  © 2026 ZanxAnime. جميع الحقوق محفوظة.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  );
}

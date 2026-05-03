import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Copyright } from "lucide-react";
import MobileTopBar from "../components/MobileTopBar";

interface CopyrightPageProps {
  onBack: () => void;
}

export default function CopyrightPage({ onBack }: CopyrightPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <MobileTopBar title="حقوق النشر" showBack onBack={onBack} />

      <ScrollArea className="h-[calc(100vh-4rem)]">
        <div className="container max-w-3xl py-6 px-4 space-y-6">
          <div className="flex items-center gap-3 mb-4">
            <Copyright className="h-8 w-8 text-anime-primary" />
            <h1 className="text-3xl font-bold">حقوق النشر والملكية الفكرية</h1>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  إخلاء المسؤولية
                </h2>
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                  <p className="text-foreground font-semibold leading-relaxed">
                    <strong>One Anime Arabia</strong> لا يستضيف أي محتوى فيديو
                    أو أنمي على خوادمه. جميع المحتويات المعروضة في التطبيق يتم
                    جلبها من مصادر خارجية عامة ومتاحة على الإنترنت.
                  </p>
                </div>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  حقوق المحتوى
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  جميع حقوق الأنمي والمحتوى المعروض تعود إلى أصحابها الأصليين:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>استوديوهات الإنتاج الأصلية</li>
                  <li>المؤلفون والمبدعون</li>
                  <li>شركات التوزيع والترخيص</li>
                  <li>منصات البث الرسمية</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  دور التطبيق
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  يعمل هذا التطبيق كـ:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>
                    <strong>دليل معلومات</strong>: نوفر معلومات عن الأنمي من
                    قواعد بيانات عامة مثل MyAnimeList و AniList
                  </li>
                  <li>
                    <strong>مجمّع روابط</strong>: نعرض روابط لمصادر خارجية متاحة
                    للجمهور
                  </li>
                  <li>
                    <strong>منصة تنظيم</strong>: نساعد المستخدمين على تنظيم
                    قوائم المشاهدة والمفضلة
                  </li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mt-3">
                  <strong>لا نقوم بـ:</strong>
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>استضافة أو تخزين أي ملفات فيديو</li>
                  <li>رفع أو نسخ محتوى محمي بحقوق النشر</li>
                  <li>تعديل أو إعادة توزيع المحتوى الأصلي</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  المصادر الخارجية
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  نستخدم واجهات برمجية (APIs) عامة ومجانية من:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>
                    <strong>Jikan API</strong>: قاعدة بيانات MyAnimeList غير
                    الرسمية
                  </li>
                  <li>
                    <strong>AniList API</strong>: قاعدة بيانات الأنمي المفتوحة
                  </li>
                  <li>
                    <strong>مصادر RSS</strong>: لأخبار الأنمي من مواقع إخبارية
                    عامة
                  </li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  جميع هذه المصادر متاحة للاستخدام العام ولا تنتهك حقوق النشر.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  الروابط الخارجية
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  عند النقر على روابط المشاهدة أو التحميل، يتم توجيهك إلى مواقع
                  خارجية. نحن:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>لا نتحكم في محتوى هذه المواقع</li>
                  <li>لا نتحمل مسؤولية قانونية عن محتواها</li>
                  <li>ننصح بمراجعة شروط الاستخدام لكل موقع</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  الاستخدام العادل
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  نشجع المستخدمين على:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>دعم الاستوديوهات والمبدعين الأصليين</li>
                  <li>الاشتراك في منصات البث الرسمية عند الإمكان</li>
                  <li>احترام حقوق الملكية الفكرية</li>
                  <li>شراء المنتجات الرسمية لدعم الصناعة</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  الإبلاغ عن انتهاكات
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  إذا كنت صاحب حقوق وتعتقد أن التطبيق ينتهك حقوقك، يرجى التواصل
                  معنا فوراً عبر صفحة "وسيلة تواصل" في الإعدادات. سنقوم بمراجعة
                  الشكوى واتخاذ الإجراءات المناسبة.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  تنويه قانوني
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  استخدام هذا التطبيق يعني موافقتك على أن:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>التطبيق مقدم "كما هو" بدون أي ضمانات</li>
                  <li>المستخدم مسؤول عن استخدامه للمحتوى الخارجي</li>
                  <li>
                    المطورون غير مسؤولين عن أي انتهاكات قد تحدث من قبل المصادر
                    الخارجية
                  </li>
                </ul>
              </section>

              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground text-center">
                  آخر تحديث: فبراير 2026
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  );
}

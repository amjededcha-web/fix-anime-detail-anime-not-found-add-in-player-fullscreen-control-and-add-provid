import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield } from "lucide-react";
import MobileTopBar from "../components/MobileTopBar";

interface PrivacyPolicyPageProps {
  onBack: () => void;
}

export default function PrivacyPolicyPage({ onBack }: PrivacyPolicyPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <MobileTopBar title="سياسة الخصوصية" showBack onBack={onBack} />

      <ScrollArea className="h-[calc(100vh-4rem)]">
        <div className="container max-w-3xl py-6 px-4 space-y-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="h-8 w-8 text-anime-primary" />
            <h1 className="text-3xl font-bold">سياسة الخصوصية</h1>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">مقدمة</h2>
                <p className="text-muted-foreground leading-relaxed">
                  نحن في One Anime Arabia نلتزم بحماية خصوصيتك. توضح هذه السياسة
                  كيفية جمع واستخدام وحماية بياناتك الشخصية.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  البيانات التي نجمعها
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  نجمع الحد الأدنى من البيانات اللازمة لتشغيل التطبيق:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>
                    الاسم (اختياري): يُطلب عند إنشاء الملف الشخصي لتخصيص تجربتك
                  </li>
                  <li>
                    معرّف المستخدم: يتم إنشاؤه تلقائياً عبر Internet Identity
                    لتأمين حسابك
                  </li>
                  <li>قائمة المفضلة والحلقات المشاهدة: لحفظ تفضيلاتك</li>
                  <li>التقييمات والتعليقات: عند اختيارك المشاركة</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  طريقة تسجيل الدخول
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  نستخدم <strong>Internet Identity</strong> فقط لتسجيل الدخول.
                  هذه خدمة آمنة ولامركزية توفرها منصة Internet Computer.
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>
                    <strong>لا نخزن كلمات المرور</strong>: لا يتطلب التطبيق أو
                    يخزن أي كلمات مرور
                  </li>
                  <li>المصادقة آمنة ومشفرة بالكامل</li>
                  <li>لا نطلب بريدك الإلكتروني أو رقم هاتفك</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  كيف نستخدم بياناتك
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  نستخدم البيانات المجمعة فقط لـ:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>تخصيص تجربتك في التطبيق</li>
                  <li>حفظ قائمة المفضلة والحلقات المشاهدة</li>
                  <li>عرض التقييمات والتعليقات</li>
                  <li>تحسين أداء التطبيق</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  <strong>لا نشارك بياناتك مع أي طرف ثالث</strong> ولا نستخدمها
                  لأغراض إعلانية.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  الأذونات المطلوبة
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  يطلب التطبيق إذن <strong>الإنترنت فقط</strong> لجلب بيانات
                  الأنمي من مصادر خارجية. لا نطلب أي أذونات إضافية مثل الكاميرا
                  أو الموقع أو جهات الاتصال.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  حذف الحساب والبيانات
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  يمكنك حذف حسابك وجميع بياناتك في أي وقت من خلال:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mr-4">
                  <li>الانتقال إلى صفحة الإعدادات</li>
                  <li>النقر على "حذف الحساب"</li>
                  <li>تأكيد الحذف</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  سيتم حذف جميع بياناتك الشخصية بشكل دائم ولا يمكن استرجاعها.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  أمان البيانات
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  نستخدم تقنية blockchain الآمنة من Internet Computer لحماية
                  بياناتك. جميع البيانات مشفرة ومخزنة بشكل آمن.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  التحديثات على السياسة
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  قد نقوم بتحديث هذه السياسة من وقت لآخر. سيتم إعلامك بأي
                  تغييرات جوهرية عبر التطبيق.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  اتصل بنا
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  إذا كان لديك أي أسئلة حول سياسة الخصوصية، يمكنك التواصل معنا
                  عبر صفحة "وسيلة تواصل" في الإعدادات.
                </p>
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

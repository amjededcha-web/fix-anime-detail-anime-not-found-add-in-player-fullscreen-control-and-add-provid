import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bug, Lightbulb, Mail, MessageCircle } from "lucide-react";
import MobileTopBar from "../components/MobileTopBar";

interface ContactPageProps {
  onBack: () => void;
}

export default function ContactPage({ onBack }: ContactPageProps) {
  const handleEmailContact = () => {
    window.location.href =
      "mailto:support@oneanime.app?subject=استفسار من تطبيق One Anime Arabia";
  };

  return (
    <div className="min-h-screen bg-background">
      <MobileTopBar title="وسيلة تواصل" showBack onBack={onBack} />

      <ScrollArea className="h-[calc(100vh-4rem)]">
        <div className="container max-w-3xl py-6 px-4 space-y-6">
          <div className="flex items-center gap-3 mb-4">
            <MessageCircle className="h-8 w-8 text-anime-primary" />
            <h1 className="text-3xl font-bold">تواصل معنا</h1>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-anime-primary">
                  نحن هنا لمساعدتك
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  إذا كان لديك أي استفسارات، اقتراحات، أو مشاكل تقنية، لا تتردد
                  في التواصل معنا. نحن نقدر ملاحظاتك ونسعى دائماً لتحسين تجربتك.
                </p>
              </section>

              <section className="space-y-4">
                <h3 className="text-lg font-bold">طرق التواصل</h3>

                <Card className="border-anime-primary/20">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-anime-primary/10">
                        <Mail className="h-6 w-6 text-anime-primary" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <h4 className="font-bold">البريد الإلكتروني</h4>
                        <p className="text-sm text-muted-foreground">
                          للاستفسارات العامة والدعم الفني
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleEmailContact}
                          className="gap-2"
                        >
                          <Mail className="h-4 w-4" />
                          إرسال بريد إلكتروني
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>

              <section className="space-y-3">
                <h3 className="text-lg font-bold">ما يمكننا مساعدتك به</h3>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Bug className="h-5 w-5 text-destructive mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-sm">
                        الإبلاغ عن مشكلة
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        إذا واجهت خطأ أو مشكلة تقنية في التطبيق
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Lightbulb className="h-5 w-5 text-yellow-500 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-sm">
                        اقتراح ميزة جديدة
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        شاركنا أفكارك لتحسين التطبيق
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <MessageCircle className="h-5 w-5 text-anime-primary mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-sm">استفسار عام</h4>
                      <p className="text-xs text-muted-foreground">
                        أسئلة حول استخدام التطبيق أو سياساته
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Mail className="h-5 w-5 text-blue-500 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-sm">حقوق النشر</h4>
                      <p className="text-xs text-muted-foreground">
                        للإبلاغ عن انتهاكات حقوق الملكية الفكرية
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-lg font-bold">نصائح للحصول على رد سريع</h3>
                <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground mr-4">
                  <li>اذكر نوع جهازك ونظام التشغيل</li>
                  <li>صف المشكلة بالتفصيل مع خطوات إعادة إنتاجها</li>
                  <li>أرفق لقطات شاشة إن أمكن</li>
                  <li>اذكر رقم الإصدار من صفحة "معلومات التطبيق"</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h3 className="text-lg font-bold">وقت الاستجابة</h3>
                <p className="text-muted-foreground leading-relaxed">
                  نسعى للرد على جميع الرسائل خلال 24-48 ساعة. في حالة
                  الاستفسارات المعقدة، قد يستغرق الأمر وقتاً أطول قليلاً.
                </p>
              </section>

              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground text-center">
                  شكراً لاستخدامك One Anime Arabia ❤️
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  );
}

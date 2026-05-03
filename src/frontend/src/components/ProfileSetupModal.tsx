import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSaveCallerUserProfile } from "../hooks/useQueries";

export default function ProfileSetupModal() {
  const [name, setName] = useState("");
  const { identity, login, loginStatus } = useInternetIdentity();
  const saveProfile = useSaveCallerUserProfile();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error("Login error:", error);
      toast.error("فشل تسجيل الدخول. الرجاء المحاولة مرة أخرى.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error("يجب تسجيل الدخول أولاً");
      return;
    }

    if (!name.trim()) {
      toast.error("الرجاء إدخال اسمك");
      return;
    }

    try {
      await saveProfile.mutateAsync({ name: name.trim() });
      toast.success("تم حفظ الملف الشخصي بنجاح!");
    } catch (error: any) {
      console.error("Profile save error:", error);
      const errorMessage = error?.message || "حدث خطأ غير متوقع";
      toast.error(`فشل حفظ الملف الشخصي: ${errorMessage}`);
    }
  };

  return (
    <Dialog open={true}>
      <DialogContent
        className="sm:max-w-md"
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex flex-col items-center gap-4 mb-2">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-anime-primary to-anime-secondary blur-md opacity-50" />
              <img
                src="/assets/generated/developer-logo-transparent.dim_512x512.png"
                alt="Developer Logo"
                className="relative h-20 w-20 object-contain rounded-full ring-2 ring-anime-primary/30"
              />
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-anime-primary animate-pulse" />
              <DialogTitle className="text-2xl">
                مرحباً بك في One Anime Arabia!
              </DialogTitle>
            </div>
          </div>
          <DialogDescription className="text-base">
            {!isAuthenticated
              ? "الرجاء تسجيل الدخول عبر Internet Identity لإنشاء ملفك الشخصي. لا نطلب كلمات مرور أو بيانات حساسة."
              : "الرجاء إدخال اسمك لإكمال إعداد حسابك. نجمع الحد الأدنى من البيانات (الاسم فقط) لتخصيص تجربتك."}
          </DialogDescription>
        </DialogHeader>

        {!isAuthenticated ? (
          <div className="space-y-4 mt-4">
            <Button
              onClick={handleLogin}
              className="w-full h-12 text-base hover:scale-105 transition-transform"
              disabled={isLoggingIn}
            >
              <LogIn className="ml-2 h-5 w-5" />
              {isLoggingIn
                ? "جاري تسجيل الدخول..."
                : "تسجيل الدخول عبر Internet Identity"}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              تسجيل الدخول آمن ولا يتطلب كلمات مرور. جميع بياناتك محمية.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            <div className="space-y-3">
              <Label htmlFor="name" className="text-base">
                الاسم
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="أدخل اسمك"
                autoFocus
                disabled={saveProfile.isPending}
                className="h-12 text-lg"
              />
              <p className="text-xs text-muted-foreground">
                سيتم استخدام اسمك فقط لتخصيص تجربتك في التطبيق.
              </p>
            </div>
            <Button
              type="submit"
              className="w-full h-12 text-base hover:scale-105 transition-transform"
              disabled={saveProfile.isPending}
            >
              {saveProfile.isPending ? "جاري الحفظ..." : "حفظ والمتابعة"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

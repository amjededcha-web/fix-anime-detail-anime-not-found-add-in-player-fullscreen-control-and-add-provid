import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { useUsernamePasswordAuth } from "../hooks/useUsernamePasswordAuth";

interface AuthPageProps {
  onBack: () => void;
  onSuccess: () => void;
}

export default function AuthPage({ onBack, onSuccess }: AuthPageProps) {
  const { signUp, signIn } = useUsernamePasswordAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sign up form state
  const [signUpUsername, setSignUpUsername] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState("");

  // Sign in form state
  const [signInUsername, setSignInUsername] = useState("");
  const [signInPassword, setSignInPassword] = useState("");

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!signUpUsername || signUpUsername.trim().length < 3) {
      setError("اسم المستخدم يجب أن يكون 3 أحرف على الأقل");
      return;
    }
    if (!signUpPassword || signUpPassword.length < 6) {
      setError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }
    if (signUpPassword !== signUpConfirmPassword) {
      setError("كلمات المرور غير متطابقة");
      return;
    }

    setIsLoading(true);
    try {
      const result = await signUp(signUpUsername.trim(), signUpPassword);
      if (result.success) {
        onSuccess();
      } else {
        setError(result.error || "حدث خطأ أثناء إنشاء الحساب");
      }
    } catch (err) {
      console.error("Register error:", err);
      setError("حدث خطأ أثناء إنشاء الحساب");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!signInUsername || !signInPassword) {
      setError("الرجاء إدخال اسم المستخدم وكلمة المرور");
      return;
    }

    setIsLoading(true);
    try {
      const result = await signIn(signInUsername.trim(), signInPassword);
      if (result.success) {
        onSuccess();
      } else {
        setError(result.error || "حدث خطأ أثناء تسجيل الدخول");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("حدث خطأ أثناء تسجيل الدخول");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col" dir="rtl">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-border">
        <button
          type="button"
          onClick={onBack}
          className="p-2 rounded-full hover:bg-accent transition-colors"
          aria-label="رجوع"
        >
          <ArrowRight className="h-5 w-5 text-foreground" />
        </button>
        <span className="text-lg font-bold">
          <span className="text-zenx-green">Zenx</span>
          <span className="text-zenx-cyan">Anime</span>
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <Tabs defaultValue="signin" className="w-full" dir="rtl">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="signin">تسجيل الدخول</TabsTrigger>
              <TabsTrigger value="signup" onClick={() => setError(null)}>
                إنشاء حساب
              </TabsTrigger>
            </TabsList>

            {/* Sign In Tab */}
            <TabsContent value="signin">
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-right text-foreground">
                    تسجيل الدخول
                  </CardTitle>
                  <CardDescription className="text-right text-muted-foreground">
                    أدخل اسم المستخدم وكلمة المرور للدخول
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSignIn} className="space-y-4">
                    {error && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    <div className="space-y-2">
                      <Label
                        htmlFor="signin-username"
                        className="text-right block text-foreground"
                      >
                        اسم المستخدم
                      </Label>
                      <Input
                        id="signin-username"
                        type="text"
                        value={signInUsername}
                        onChange={(e) => {
                          setSignInUsername(e.target.value);
                          setError(null);
                        }}
                        placeholder="أدخل اسم المستخدم"
                        required
                        disabled={isLoading}
                        className="text-right"
                        dir="rtl"
                        autoComplete="username"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="signin-password"
                        className="text-right block text-foreground"
                      >
                        كلمة المرور
                      </Label>
                      <Input
                        id="signin-password"
                        type="password"
                        value={signInPassword}
                        onChange={(e) => {
                          setSignInPassword(e.target.value);
                          setError(null);
                        }}
                        placeholder="أدخل كلمة المرور"
                        required
                        disabled={isLoading}
                        className="text-right"
                        dir="rtl"
                        autoComplete="current-password"
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-zenx-green hover:bg-zenx-green-hover text-black font-bold"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                          جاري تسجيل الدخول...
                        </>
                      ) : (
                        "تسجيل الدخول"
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Sign Up Tab */}
            <TabsContent value="signup">
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-right text-foreground">
                    إنشاء حساب جديد
                  </CardTitle>
                  <CardDescription className="text-right text-muted-foreground">
                    أدخل بياناتك لإنشاء حساب جديد
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSignUp} className="space-y-4">
                    {error && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    <div className="space-y-2">
                      <Label
                        htmlFor="signup-username"
                        className="text-right block text-foreground"
                      >
                        اسم المستخدم
                      </Label>
                      <Input
                        id="signup-username"
                        type="text"
                        value={signUpUsername}
                        onChange={(e) => {
                          setSignUpUsername(e.target.value);
                          setError(null);
                        }}
                        placeholder="اختر اسم مستخدم (3 أحرف على الأقل)"
                        required
                        minLength={3}
                        disabled={isLoading}
                        className="text-right"
                        dir="rtl"
                        autoComplete="username"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="signup-password"
                        className="text-right block text-foreground"
                      >
                        كلمة المرور
                      </Label>
                      <Input
                        id="signup-password"
                        type="password"
                        value={signUpPassword}
                        onChange={(e) => {
                          setSignUpPassword(e.target.value);
                          setError(null);
                        }}
                        placeholder="اختر كلمة مرور (6 أحرف على الأقل)"
                        required
                        minLength={6}
                        disabled={isLoading}
                        className="text-right"
                        dir="rtl"
                        autoComplete="new-password"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="signup-confirm-password"
                        className="text-right block text-foreground"
                      >
                        تأكيد كلمة المرور
                      </Label>
                      <Input
                        id="signup-confirm-password"
                        type="password"
                        value={signUpConfirmPassword}
                        onChange={(e) => {
                          setSignUpConfirmPassword(e.target.value);
                          setError(null);
                        }}
                        placeholder="أعد إدخال كلمة المرور"
                        required
                        minLength={6}
                        disabled={isLoading}
                        className="text-right"
                        dir="rtl"
                        autoComplete="new-password"
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-zenx-green hover:bg-zenx-green-hover text-black font-bold"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                          جاري إنشاء الحساب...
                        </>
                      ) : (
                        "إنشاء حساب"
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

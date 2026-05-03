import { useEffect, useState } from "react";

interface AuthSession {
  username: string;
  token: string;
  expiresAt: number;
}

const SESSION_KEY = "zenx_auth_session";
const SESSION_DURATION = 1000 * 60 * 60 * 24 * 7; // 7 days

export function useUsernamePasswordAuth() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Load session from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      if (stored) {
        const parsed: AuthSession = JSON.parse(stored);
        if (parsed.expiresAt > Date.now()) {
          setSession(parsed);
        } else {
          localStorage.removeItem(SESSION_KEY);
        }
      }
    } catch (error) {
      console.error("Failed to load session:", error);
      localStorage.removeItem(SESSION_KEY);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  const signUp = async (
    username: string,
    password: string,
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      // Validate inputs
      if (!username || username.trim().length < 3) {
        return {
          success: false,
          error: "اسم المستخدم يجب أن يكون 3 أحرف على الأقل",
        };
      }
      if (!password || password.length < 6) {
        return {
          success: false,
          error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
        };
      }

      // Check if username already exists
      const existingUsers = JSON.parse(
        localStorage.getItem("zenx_users") || "{}",
      );
      if (existingUsers[username.toLowerCase()]) {
        return { success: false, error: "اسم المستخدم موجود بالفعل" };
      }

      // Store user credentials (in production, this would be backend-managed)
      existingUsers[username.toLowerCase()] = {
        username: username.trim(),
        passwordHash: btoa(password), // Simple encoding (NOT secure for production)
        createdAt: Date.now(),
      };
      localStorage.setItem("zenx_users", JSON.stringify(existingUsers));

      // Create session
      const newSession: AuthSession = {
        username: username.trim(),
        token: btoa(`${username}:${Date.now()}`),
        expiresAt: Date.now() + SESSION_DURATION,
      };

      localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
      setSession(newSession);

      return { success: true };
    } catch (error) {
      console.error("Sign up error:", error);
      return { success: false, error: "حدث خطأ أثناء إنشاء الحساب" };
    }
  };

  const signIn = async (
    username: string,
    password: string,
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      // Validate inputs
      if (!username || !password) {
        return {
          success: false,
          error: "الرجاء إدخال اسم المستخدم وكلمة المرور",
        };
      }

      // Check credentials
      const existingUsers = JSON.parse(
        localStorage.getItem("zenx_users") || "{}",
      );
      const user = existingUsers[username.toLowerCase()];

      if (!user || user.passwordHash !== btoa(password)) {
        return {
          success: false,
          error: "اسم المستخدم أو كلمة المرور غير صحيحة",
        };
      }

      // Create session
      const newSession: AuthSession = {
        username: user.username,
        token: btoa(`${username}:${Date.now()}`),
        expiresAt: Date.now() + SESSION_DURATION,
      };

      localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
      setSession(newSession);

      return { success: true };
    } catch (error) {
      console.error("Sign in error:", error);
      return { success: false, error: "حدث خطأ أثناء تسجيل الدخول" };
    }
  };

  const signOut = () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  };

  const isAuthenticated = !!session && session.expiresAt > Date.now();

  return {
    session,
    isAuthenticated,
    isInitializing,
    signUp,
    signIn,
    signOut,
    username: session?.username || null,
  };
}

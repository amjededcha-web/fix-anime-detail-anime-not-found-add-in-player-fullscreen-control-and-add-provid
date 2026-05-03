import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { clearUserScopedCache } from "../utils/authCache";
import { useInternetIdentity } from "./useInternetIdentity";
import { useOnlineStatus } from "./useOnlineStatus";

export function useAuthActions() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { isOnline } = useOnlineStatus();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const handleLogin = async () => {
    if (!isOnline) {
      toast.error(
        "No internet connection. Please check your connection and try again.",
      );
      return false;
    }

    try {
      await login();
      queryClient.invalidateQueries();
      return true;
    } catch (error: any) {
      console.error("Login error:", error);

      if (error.message === "User is already authenticated") {
        await clear();
        setTimeout(() => login(), 300);
        return false;
      }

      if (
        error.message?.includes("UserInterrupt") ||
        error.message?.includes("cancelled")
      ) {
        toast.info("Login cancelled");
        return false;
      }

      toast.error("Login failed. Please try again.");
      return false;
    }
  };

  const handleLogout = async () => {
    try {
      await clear();
      queryClient.clear();
      clearUserScopedCache();
      toast.success("Logged out successfully");
      return true;
    } catch (error: any) {
      console.error("Logout error:", error);
      toast.error("An error occurred during logout");
      return false;
    }
  };

  const handleSwitchAccount = async () => {
    if (!isOnline) {
      toast.error(
        "No internet connection. Please check your connection and try again.",
      );
      return false;
    }

    try {
      await clear();
      queryClient.clear();
      clearUserScopedCache();

      setTimeout(async () => {
        try {
          await login();
          queryClient.invalidateQueries();
          toast.success("Account switched successfully");
        } catch (error: any) {
          console.error("Switch account login error:", error);
          toast.error("Failed to log in with new account");
        }
      }, 300);

      return true;
    } catch (error: any) {
      console.error("Switch account error:", error);
      toast.error("An error occurred while switching accounts");
      return false;
    }
  };

  return {
    handleLogin,
    handleLogout,
    handleSwitchAccount,
    isAuthenticated,
    isLoggingIn,
    identity,
  };
}

import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "../hooks/useOnlineStatus";

export default function OfflineBanner() {
  const { isOnline } = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="bg-destructive text-destructive-foreground py-2 px-4">
      <div className="container flex items-center justify-center gap-2">
        <WifiOff className="h-4 w-4" />
        <p className="text-sm font-medium">
          لا يوجد اتصال بالإنترنت. بعض الميزات قد لا تعمل.
        </p>
      </div>
    </div>
  );
}

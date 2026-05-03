import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Bell,
  BellOff,
  CheckCheck,
  Download,
  Info,
  Play,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AppNotification } from "../utils/notifications";
import {
  clearAllNotifications,
  getNotificationHistory,
  getUnreadCount,
  markAllNotificationsRead,
} from "../utils/notifications";

const TYPE_ICONS: Record<AppNotification["type"], React.ReactNode> = {
  new_episode: <Play className="h-4 w-4 text-purple-400" />,
  download_complete: <Download className="h-4 w-4 text-green-400" />,
  system: <Info className="h-4 w-4 text-blue-400" />,
};

function formatRelative(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return `منذ ${diff} ثانية`;
  if (diff < 3600) return `منذ ${Math.floor(diff / 60)} دقيقة`;
  if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} ساعة`;
  return `منذ ${Math.floor(diff / 86400)} يوم`;
}

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  const refresh = () => {
    setNotifications(getNotificationHistory());
    setUnread(getUnreadCount());
  };

  // Poll every 10 seconds for new notifications
  // biome-ignore lint/correctness/useExhaustiveDependencies: refresh is intentionally stable
  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 10_000);
    return () => clearInterval(interval);
  }, []);

  // Close panel when clicking outside
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleOpen = () => {
    setOpen((p) => !p);
    refresh();
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead();
    refresh();
  };

  const handleClearAll = () => {
    clearAllNotifications();
    refresh();
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={handleOpen}
        className="relative h-9 w-9 flex items-center justify-center rounded-lg text-white/50 hover:text-purple-300 hover:bg-purple-900/30 transition-all duration-200"
        data-ocid="notifications.open_modal_button"
        title="مركز الإشعارات"
        aria-label="مركز الإشعارات"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 rounded-full text-[10px] font-bold flex items-center justify-center px-0.5"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.55 0.26 298), oklch(0.45 0.22 295))",
              color: "white",
            }}
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute top-full left-0 mt-2 w-80 rounded-2xl overflow-hidden z-50 shadow-2xl"
          style={{
            background: "oklch(0.08 0.04 290)",
            border: "1px solid oklch(0.28 0.12 292 / 0.5)",
            boxShadow: "0 8px 40px oklch(0.05 0.02 285 / 0.8)",
            direction: "rtl",
          }}
          data-ocid="notifications.popover"
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: "1px solid oklch(0.2 0.08 290 / 0.5)" }}
          >
            <div className="flex items-center gap-2">
              <Bell
                className="h-4 w-4"
                style={{ color: "oklch(0.62 0.22 298)" }}
              />
              <span className="text-sm font-bold font-cairo text-white">
                الإشعارات
              </span>
              {unread > 0 && (
                <Badge
                  className="text-[10px] px-1.5 py-0 h-4"
                  style={{
                    background: "oklch(0.45 0.22 295 / 0.3)",
                    color: "oklch(0.78 0.22 298)",
                    border: "1px solid oklch(0.45 0.22 295 / 0.4)",
                  }}
                >
                  {unread}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unread > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="h-7 w-7 flex items-center justify-center rounded-lg text-white/40 hover:text-green-400 hover:bg-green-900/20 transition-all"
                  title="تعليم الكل كمقروء"
                  data-ocid="notifications.confirm_button"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="h-7 w-7 flex items-center justify-center rounded-lg text-white/40 hover:text-red-400 hover:bg-red-900/20 transition-all"
                  title="مسح الكل"
                  data-ocid="notifications.delete_button"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-7 w-7 flex items-center justify-center rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all"
                data-ocid="notifications.close_button"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* List */}
          <ScrollArea className="max-h-[340px]">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-10 px-4 text-center">
                <BellOff className="h-10 w-10 text-white/20" />
                <p className="text-sm text-white/40 font-cairo">
                  لا توجد إشعارات
                </p>
              </div>
            ) : (
              <div className="py-1">
                {notifications.map((notif, idx) => (
                  <div
                    key={notif.id}
                    className="flex items-start gap-3 px-4 py-3 transition-colors"
                    style={{
                      background: notif.read
                        ? "transparent"
                        : "oklch(0.45 0.22 295 / 0.06)",
                      borderBottom:
                        idx < notifications.length - 1
                          ? "1px solid oklch(0.18 0.06 290 / 0.3)"
                          : "none",
                    }}
                    data-ocid={`notifications.item.${idx + 1}`}
                  >
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: "oklch(0.12 0.06 290 / 0.5)" }}
                    >
                      {TYPE_ICONS[notif.type]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white/90 font-cairo line-clamp-1">
                        {notif.title}
                      </p>
                      <p className="text-xs text-white/50 font-cairo mt-0.5 leading-relaxed">
                        {notif.body}
                      </p>
                      <p
                        className="text-[10px] mt-1 font-cairo"
                        style={{ color: "oklch(0.55 0.12 290)" }}
                      >
                        {formatRelative(notif.timestamp)}
                      </p>
                    </div>
                    {!notif.read && (
                      <div
                        className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                        style={{ background: "oklch(0.62 0.3 300)" }}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      )}
    </div>
  );
}

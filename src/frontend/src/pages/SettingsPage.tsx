import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  ChevronLeft,
  Copyright,
  Download,
  Eye,
  Gauge,
  Info,
  Mail,
  Monitor,
  RotateCcw,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import DownloadManager from "../components/DownloadManager";
import MobileTopBar from "../components/MobileTopBar";
import SettingsRow from "../components/SettingsRow";
import { useDeleteAccount } from "../hooks/useAccountDeletion";
import { useExtendedSettings } from "../hooks/useExtendedSettings";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSensitiveContentPreference } from "../hooks/useSensitiveContentPreference";
import {
  useGetUserSettings,
  useUpdateUserSettings,
} from "../hooks/useUserSettings";
import {
  getNotificationPrefs,
  saveNotificationPrefs,
} from "../utils/notifications";

interface SettingsPageProps {
  onBack: () => void;
  onNavigateToPrivacy: () => void;
  onNavigateToCopyright: () => void;
  onNavigateToAppInfo: () => void;
  onNavigateToContact: () => void;
  onNavigateToAbout: () => void;
}

function SectionCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-0">
      <div className="flex items-center gap-2 px-1 mb-2">
        <span style={{ color: "oklch(0.62 0.22 298)" }}>{icon}</span>
        <h2
          className="text-sm font-bold font-cairo uppercase tracking-wider"
          style={{ color: "oklch(0.62 0.18 298)" }}
        >
          {title}
        </h2>
      </div>
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: "oklch(0.09 0.03 285)",
          border: "1px solid oklch(0.2 0.07 290 / 0.6)",
        }}
      >
        {children}
      </div>
    </section>
  );
}

function SliderRow({
  label,
  description,
  value,
  min,
  max,
  step,
  displayValue,
  onChange,
}: {
  label: string;
  description?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (v: number) => void;
}) {
  return (
    <div
      className="px-4 py-3.5"
      style={{ borderBottom: "1px solid oklch(0.18 0.06 290 / 0.5)" }}
    >
      <div className="flex items-center justify-between mb-2">
        <span
          className="text-sm font-cairo"
          style={{ color: "oklch(0.88 0.02 285)" }}
        >
          {label}
        </span>
        <span
          className="text-xs font-bold font-cairo px-2 py-0.5 rounded-lg"
          style={{
            background: "oklch(0.45 0.22 295 / 0.15)",
            color: "oklch(0.78 0.22 298)",
          }}
        >
          {displayValue}
        </span>
      </div>
      {description && (
        <p
          className="text-xs font-cairo mb-2"
          style={{ color: "oklch(0.52 0.08 285)" }}
        >
          {description}
        </p>
      )}
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => onChange(v)}
        className="w-full"
      />
      <div
        className="flex justify-between text-[10px] mt-1"
        style={{ color: "oklch(0.45 0.08 285)" }}
      >
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

function SegmentRow<T extends string>({
  label,
  description,
  options,
  value,
  onChange,
}: {
  label: string;
  description?: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div
      className="px-4 py-3.5"
      style={{ borderBottom: "1px solid oklch(0.18 0.06 290 / 0.5)" }}
    >
      <p
        className="text-sm font-cairo mb-1.5"
        style={{ color: "oklch(0.88 0.02 285)" }}
      >
        {label}
      </p>
      {description && (
        <p
          className="text-xs font-cairo mb-2"
          style={{ color: "oklch(0.52 0.08 285)" }}
        >
          {description}
        </p>
      )}
      <div className="flex gap-1.5 flex-wrap">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className="text-xs px-3 py-1.5 rounded-xl font-cairo transition-all duration-200"
            style={
              value === opt.value
                ? {
                    background:
                      "linear-gradient(135deg, oklch(0.40 0.20 293), oklch(0.55 0.26 298))",
                    color: "white",
                  }
                : {
                    background: "oklch(0.12 0.04 285)",
                    color: "oklch(0.62 0.12 290)",
                    border: "1px solid oklch(0.25 0.08 290 / 0.5)",
                  }
            }
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function SettingsPage({
  onBack,
  onNavigateToPrivacy,
  onNavigateToCopyright,
  onNavigateToAppInfo,
  onNavigateToContact,
  onNavigateToAbout,
}: SettingsPageProps) {
  const { identity } = useInternetIdentity();
  const { data: settings, isLoading } = useGetUserSettings();
  const updateSettings = useUpdateUserSettings();
  const deleteAccount = useDeleteAccount();
  const { showSensitiveContent, toggleSensitiveContent } =
    useSensitiveContentPreference();
  const { settings: extSettings, updateSettings: updateExtSettings } =
    useExtendedSettings();
  const queryClient = useQueryClient();

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showResetStatsDialog, setShowResetStatsDialog] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState(() => getNotificationPrefs());

  const isAuthenticated = !!identity;

  const handleNotificationsToggle = async (enabled: boolean) => {
    if (!isAuthenticated) {
      toast.error("يجب تسجيل الدخول لتغيير الإعدادات");
      return;
    }
    try {
      await updateSettings.mutateAsync({
        showSensitiveContent: settings?.showSensitiveContent ?? false,
        notificationsEnabled: enabled,
      });
    } catch (error) {
      console.error("Failed to update notifications:", error);
    }
  };

  const handleSensitiveContentToggle = async (enabled: boolean) => {
    toggleSensitiveContent();
    if (isAuthenticated) {
      try {
        await updateSettings.mutateAsync({
          showSensitiveContent: enabled,
          notificationsEnabled: settings?.notificationsEnabled ?? false,
        });
      } catch (error) {
        console.error("Failed to update sensitive content setting:", error);
      }
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount.mutateAsync();
      toast.success("تم حذف الحساب بنجاح");
      setShowDeleteDialog(false);
      queryClient.clear();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "فشل حذف الحساب";
      toast.error(message);
    }
  };

  const handleResetStats = () => {
    try {
      queryClient.invalidateQueries({ queryKey: ["watchStatistics"] });
      queryClient.invalidateQueries({ queryKey: ["watchedEpisodes"] });
      queryClient.invalidateQueries({ queryKey: ["playbackPositions"] });
      toast.success("تم إعادة تعيين الإحصائيات");
      setShowResetStatsDialog(false);
    } catch {
      toast.error("فشل إعادة تعيين الإحصائيات");
    }
  };

  const updateNotifPref = (key: keyof typeof notifPrefs, val: boolean) => {
    const updated = { ...notifPrefs, [key]: val };
    setNotifPrefs(updated);
    saveNotificationPrefs(updated);
  };

  return (
    <div
      className="min-h-screen pb-24"
      style={{
        background:
          "linear-gradient(180deg, oklch(0.05 0.01 285) 0%, oklch(0.07 0.03 290) 40%, oklch(0.05 0.01 285) 100%)",
      }}
      dir="rtl"
    >
      <MobileTopBar title="الإعدادات" onBack={onBack} />

      <div className="px-4 pt-20 space-y-6">
        {/* Developer Branding Card */}
        <div
          className="relative rounded-2xl p-5 flex flex-col items-center gap-3 overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.12 0.07 290), oklch(0.18 0.1 295), oklch(0.12 0.06 285))",
            border: "1px solid oklch(0.35 0.18 295 / 0.5)",
            boxShadow:
              "0 0 30px oklch(0.55 0.26 298 / 0.15), inset 0 0 40px oklch(0.1 0.05 290 / 0.3)",
          }}
        >
          <div
            className="absolute -top-8 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, oklch(0.55 0.26 298 / 0.3) 0%, transparent 70%)",
              filter: "blur(12px)",
            }}
          />
          <img
            src="/assets/generated/developer-logo-transparent.dim_512x512.png"
            alt="Developer Logo"
            className="h-20 w-20 object-contain relative z-10 drop-shadow-lg"
          />
          <div className="text-center relative z-10">
            <p
              className="text-lg font-bold font-cairo"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.85 0.18 300), oklch(0.95 0.1 295))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              ZenxAnime
            </p>
            <p
              className="text-xs font-cairo mt-0.5"
              style={{ color: "oklch(0.6 0.1 295)" }}
            >
              طوّره
            </p>
            <p
              className="text-base font-semibold font-cairo"
              style={{ color: "oklch(0.78 0.2 300)" }}
            >
              Luffy1071
            </p>
          </div>
        </div>

        {/* Account Section */}
        {isAuthenticated && (
          <SectionCard title="الحساب" icon={<User className="w-4 h-4" />}>
            <SettingsRow
              label="حذف الحساب"
              description="حذف جميع بياناتك نهائياً"
              icon={<Trash2 className="w-4 h-4" />}
              danger
              control={
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setShowDeleteDialog(true)}
                  disabled={deleteAccount.isPending}
                  className="font-cairo text-xs h-8 px-3 rounded-lg"
                  data-ocid="settings.delete_account_button"
                >
                  <Trash2 className="h-3.5 w-3.5 ml-1" />
                  حذف
                </Button>
              }
              showSeparator={false}
            />
          </SectionCard>
        )}

        {/* Player Section */}
        <SectionCard title="المشغّل" icon={<Gauge className="w-4 h-4" />}>
          {/* Default Quality */}
          <SegmentRow
            label="جودة التشغيل الافتراضية"
            options={[
              { value: "auto", label: "تلقائي" },
              { value: "360p", label: "360p" },
              { value: "480p", label: "480p" },
              { value: "720p", label: "720p" },
              { value: "1080p", label: "1080p" },
            ]}
            value={extSettings.preferredQuality}
            onChange={(v) => updateExtSettings({ preferredQuality: v })}
          />

          {/* Playback Speed */}
          <SliderRow
            label="سرعة التشغيل"
            value={extSettings.playbackSpeed}
            min={0.25}
            max={2.0}
            step={0.25}
            displayValue={`${extSettings.playbackSpeed}x`}
            onChange={(v) => updateExtSettings({ playbackSpeed: v })}
          />

          {/* Auto-resume */}
          <div
            className="px-4 py-3.5"
            style={{ borderBottom: "1px solid oklch(0.18 0.06 290 / 0.5)" }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-sm font-cairo"
                  style={{ color: "oklch(0.88 0.02 285)" }}
                >
                  استئناف من آخر موضع
                </p>
                <p
                  className="text-xs font-cairo mt-0.5"
                  style={{ color: "oklch(0.52 0.08 285)" }}
                >
                  تشغيل الحلقة من حيث توقفت
                </p>
              </div>
              <Switch
                checked={extSettings.autoResume}
                onCheckedChange={(v) => updateExtSettings({ autoResume: v })}
                className="data-[state=checked]:bg-purple-600"
              />
            </div>
          </div>

          {/* Auto-play next */}
          <div
            className="px-4 py-3.5"
            style={{ borderBottom: "1px solid oklch(0.18 0.06 290 / 0.5)" }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-sm font-cairo"
                  style={{ color: "oklch(0.88 0.02 285)" }}
                >
                  تشغيل الحلقة التالية تلقائياً
                </p>
              </div>
              <Switch
                checked={extSettings.autoPlayNext}
                onCheckedChange={(v) => updateExtSettings({ autoPlayNext: v })}
                className="data-[state=checked]:bg-purple-600"
              />
            </div>
          </div>

          {/* Subtitle font size */}
          <SegmentRow
            label="حجم خط الترجمة"
            options={[
              { value: "small", label: "صغير" },
              { value: "medium", label: "متوسط" },
              { value: "large", label: "كبير" },
            ]}
            value={extSettings.subtitleFontSize}
            onChange={(v) =>
              updateExtSettings({
                subtitleFontSize: v as "small" | "medium" | "large",
              })
            }
          />

          {/* Subtitle background */}
          <SegmentRow
            label="خلفية الترجمة"
            options={[
              { value: "none", label: "بدون" },
              { value: "semi", label: "شفاف" },
              { value: "opaque", label: "معتم" },
            ]}
            value={extSettings.subtitleBackground}
            onChange={(v) =>
              updateExtSettings({
                subtitleBackground: v as "none" | "semi" | "opaque",
              })
            }
          />

          {/* Subtitle sync offset */}
          <SliderRow
            label="تزامن الترجمة"
            description="تقديم أو تأخير الترجمة بالثواني"
            value={extSettings.subtitleSyncOffset}
            min={-2}
            max={2}
            step={0.1}
            displayValue={`${extSettings.subtitleSyncOffset > 0 ? "+" : ""}${extSettings.subtitleSyncOffset.toFixed(1)}s`}
            onChange={(v) => updateExtSettings({ subtitleSyncOffset: v })}
          />

          {/* External player choice */}
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1">
                <p
                  className="text-sm font-cairo"
                  style={{ color: "oklch(0.88 0.02 285)" }}
                >
                  استخدام المشغّل الخارجي افتراضياً
                </p>
                <p
                  className="text-xs font-cairo mt-0.5"
                  style={{ color: "oklch(0.52 0.08 285)" }}
                >
                  يُنصح باستخدام المشغّل الداخلي للحصول على أفضل تجربة
                </p>
              </div>
              <Switch
                checked={extSettings.useExternalPlayer}
                onCheckedChange={(v) =>
                  updateExtSettings({ useExternalPlayer: v })
                }
                className="data-[state=checked]:bg-purple-600"
                data-ocid="settings.external_player_switch"
              />
            </div>
          </div>
        </SectionCard>

        {/* Privacy Section */}
        <SectionCard title="الخصوصية" icon={<Shield className="w-4 h-4" />}>
          <SettingsRow
            label="المحتوى الحساس"
            description="عرض تحذيرات المحتوى الحساس في التطبيق"
            icon={<Eye className="w-4 h-4" />}
            control={
              <Switch
                checked={showSensitiveContent}
                onCheckedChange={handleSensitiveContentToggle}
                disabled={isLoading}
                data-ocid="settings.sensitive_content_switch"
                className="data-[state=checked]:bg-purple-600"
              />
            }
            showSeparator={false}
          />
        </SectionCard>

        {/* Notifications Section */}
        {isAuthenticated && (
          <SectionCard title="الإشعارات" icon={<Bell className="w-4 h-4" />}>
            <SettingsRow
              label="تفعيل الإشعارات"
              description="تلقي إشعارات داخل التطبيق"
              icon={<Bell className="w-4 h-4" />}
              control={
                <Switch
                  checked={settings?.notificationsEnabled ?? false}
                  onCheckedChange={handleNotificationsToggle}
                  disabled={isLoading || updateSettings.isPending}
                  data-ocid="settings.notifications_switch"
                  className="data-[state=checked]:bg-purple-600"
                />
              }
            />
            <SettingsRow
              label="إشعارات الحلقات الجديدة"
              icon={<Bell className="w-4 h-4" />}
              control={
                <Switch
                  checked={notifPrefs.newEpisode}
                  onCheckedChange={(v) => updateNotifPref("newEpisode", v)}
                  className="data-[state=checked]:bg-purple-600"
                />
              }
            />
            <SettingsRow
              label="إشعارات اكتمال التنزيل"
              icon={<Download className="w-4 h-4" />}
              control={
                <Switch
                  checked={notifPrefs.downloadComplete}
                  onCheckedChange={(v) =>
                    updateNotifPref("downloadComplete", v)
                  }
                  className="data-[state=checked]:bg-purple-600"
                />
              }
            />
            <SettingsRow
              label="إشعارات النظام"
              icon={<Monitor className="w-4 h-4" />}
              control={
                <Switch
                  checked={notifPrefs.systemNotifications}
                  onCheckedChange={(v) =>
                    updateNotifPref("systemNotifications", v)
                  }
                  className="data-[state=checked]:bg-purple-600"
                />
              }
              showSeparator={false}
            />
          </SectionCard>
        )}

        {/* Downloads Section */}
        <SectionCard title="التنزيلات" icon={<Download className="w-4 h-4" />}>
          <div className="p-4">
            <DownloadManager />
          </div>
        </SectionCard>

        {/* Watch Statistics Section */}
        {isAuthenticated && (
          <SectionCard
            title="إحصائيات المشاهدة"
            icon={<RotateCcw className="w-4 h-4" />}
          >
            <SettingsRow
              label="إعادة تعيين الإحصائيات"
              description="مسح جميع سجل المشاهدة والإحصائيات"
              icon={<RotateCcw className="w-4 h-4" />}
              control={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowResetStatsDialog(true)}
                  className="font-cairo text-xs h-8 px-3 rounded-lg"
                  style={{
                    background: "oklch(0.12 0.04 285)",
                    border: "1px solid oklch(0.28 0.1 292 / 0.6)",
                    color: "oklch(0.72 0.15 298)",
                  }}
                  data-ocid="settings.reset_stats_button"
                >
                  <RotateCcw className="h-3.5 w-3.5 ml-1" />
                  إعادة
                </Button>
              }
              showSeparator={false}
            />
          </SectionCard>
        )}

        {/* Information Section */}
        <SectionCard title="المعلومات" icon={<Info className="w-4 h-4" />}>
          {(
            [
              {
                label: "حول التطبيق",
                icon: <Info className="w-4 h-4" />,
                onClick: onNavigateToAbout,
                ocid: "settings.about_link",
              },
              {
                label: "سياسة الخصوصية",
                icon: <Shield className="w-4 h-4" />,
                onClick: onNavigateToPrivacy,
                ocid: "settings.privacy_link",
              },
              {
                label: "حقوق النشر",
                icon: <Copyright className="w-4 h-4" />,
                onClick: onNavigateToCopyright,
                ocid: "settings.copyright_link",
              },
              {
                label: "معلومات التطبيق",
                icon: <Info className="w-4 h-4" />,
                onClick: onNavigateToAppInfo,
                ocid: "settings.app_info_link",
              },
              {
                label: "اتصل بنا",
                icon: <Mail className="w-4 h-4" />,
                onClick: onNavigateToContact,
                ocid: "settings.contact_link",
                last: true,
              },
            ] as const
          ).map((item, idx, arr) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              data-ocid={item.ocid}
              className="w-full flex items-center gap-3 px-4 py-3.5 transition-all duration-200"
              style={{
                borderBottom:
                  idx < arr.length - 1
                    ? "1px solid oklch(0.18 0.06 290 / 0.5)"
                    : "none",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "oklch(0.12 0.05 290 / 0.5)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "transparent";
              }}
            >
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: "oklch(0.15 0.07 290 / 0.5)",
                  border: "1px solid oklch(0.28 0.1 292 / 0.4)",
                  color: "oklch(0.65 0.2 298)",
                }}
              >
                {item.icon}
              </div>
              <span
                className="flex-1 text-sm font-cairo text-right"
                style={{ color: "oklch(0.88 0.02 285)" }}
              >
                {item.label}
              </span>
              <ChevronLeft
                className="h-4 w-4"
                style={{ color: "oklch(0.45 0.1 290)" }}
              />
            </button>
          ))}
        </SectionCard>

        {/* Footer */}
        <div className="text-center py-4 space-y-1">
          <p
            className="text-xs font-cairo"
            style={{ color: "oklch(0.42 0.08 285)" }}
          >
            الإصدار 1.0.0
          </p>
          <p
            className="text-xs font-cairo"
            style={{ color: "oklch(0.38 0.07 285)" }}
          >
            Made with <span style={{ color: "oklch(0.65 0.22 25)" }}>❤️</span> by{" "}
            <span
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.72 0.22 298), oklch(0.85 0.15 300))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Luffy1071
            </span>
          </p>
        </div>
      </div>

      {/* Delete Account Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-cairo">
              هل أنت متأكد؟
            </AlertDialogTitle>
            <AlertDialogDescription className="font-cairo">
              سيتم حذف جميع بياناتك نهائياً.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="font-cairo"
              data-ocid="settings.delete_cancel_button"
            >
              إلغاء
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-cairo"
              data-ocid="settings.delete_confirm_button"
            >
              حذف الحساب
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reset Stats Dialog */}
      <AlertDialog
        open={showResetStatsDialog}
        onOpenChange={setShowResetStatsDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-cairo">
              إعادة تعيين الإحصائيات
            </AlertDialogTitle>
            <AlertDialogDescription className="font-cairo">
              سيتم مسح جميع إحصائيات المشاهدة. هل تريد المتابعة؟
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="font-cairo"
              data-ocid="settings.reset_cancel_button"
            >
              إلغاء
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleResetStats}
              className="font-cairo"
              data-ocid="settings.reset_confirm_button"
            >
              إعادة تعيين
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

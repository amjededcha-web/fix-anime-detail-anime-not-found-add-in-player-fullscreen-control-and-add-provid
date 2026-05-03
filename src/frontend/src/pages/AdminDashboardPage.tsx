import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  ArrowRight,
  Film,
  Loader2,
  Lock,
  Plus,
  Trash2,
  Tv,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddAdminAnime,
  useAddAdminEpisode,
  useDeleteAdminAnime,
  useDeleteAdminEpisode,
  useGetAdminAnimes,
  useGetAllAdminEpisodes,
} from "../hooks/useAdminQueries";
import type { AdminAnime, AdminEpisode } from "../types/adminTypes";

const ADMIN_PASSWORD = "Luffy1071";

const GENRES = [
  "أكشن",
  "كوميدي",
  "دراما",
  "خيال علمي",
  "مغامرة",
  "رومانسي",
  "رعب",
  "خيال",
  "رياضي",
];

interface AdminDashboardPageProps {
  onBack: () => void;
  onPlayEpisode?: (episode: AdminEpisode, animes: AdminAnime[]) => void;
}

function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      onUnlock();
    } else {
      setError("كلمة المرور غير صحيحة");
      setPassword("");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div className="w-full max-w-sm mx-4">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 rounded-full bg-purple-900/40 flex items-center justify-center mb-4 border border-purple-700">
            <Lock className="h-7 w-7 text-purple-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">لوحة التحكم</h1>
          <p className="text-white/50 text-sm mt-1">
            أدخل كلمة المرور للمتابعة
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              type="password"
              placeholder="كلمة المرور"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              className="bg-[#111] border-purple-800 text-white text-right placeholder:text-white/30 focus:border-purple-500"
              dir="rtl"
              data-ocid="admin.input"
            />
            {error && (
              <p
                className="text-red-400 text-sm mt-1.5 flex items-center gap-1"
                data-ocid="admin.error_state"
              >
                <AlertCircle className="h-3 w-3" />
                {error}
              </p>
            )}
          </div>
          <Button
            type="submit"
            className="w-full bg-purple-700 hover:bg-purple-600 font-bold"
            data-ocid="admin.submit_button"
          >
            دخول
          </Button>
        </form>
      </div>
    </div>
  );
}

function AddAnimeForm({ adminPassword }: { adminPassword: string }) {
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("");
  const addAnime = useAddAdminAnime();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !genre) {
      toast.error("الاسم والنوع مطلوبان");
      return;
    }
    try {
      const result = await addAnime.mutateAsync({
        name,
        imageUrl,
        description,
        genre,
        adminPassword,
      });
      if (result.__kind__ === "success") {
        toast.success("تم إضافة الأنمي بنجاح");
        setName("");
        setImageUrl("");
        setDescription("");
        setGenre("");
      } else if (result.__kind__ === "invalidPassword") {
        toast.error("كلمة المرور غير صحيحة");
      } else {
        toast.error("حدث خطأ أثناء الإضافة");
      }
    } catch {
      toast.error("فشل الاتصال بالخادم");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3" dir="rtl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-white/80 text-sm">اسم الأنمي *</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: ناروتو"
            className="bg-[#111] border-purple-800 text-white placeholder:text-white/30"
            data-ocid="admin.anime.input"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-white/80 text-sm">رابط الصورة</Label>
          <Input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
            className="bg-[#111] border-purple-800 text-white placeholder:text-white/30"
            data-ocid="admin.anime-image.input"
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-white/80 text-sm">النوع *</Label>
        <Select value={genre} onValueChange={setGenre}>
          <SelectTrigger
            className="bg-[#111] border-purple-800 text-white"
            data-ocid="admin.anime-genre.select"
          >
            <SelectValue placeholder="اختر النوع" />
          </SelectTrigger>
          <SelectContent className="bg-[#1a1a2e] border-purple-800">
            {GENRES.map((g) => (
              <SelectItem key={g} value={g} className="text-white">
                {g}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label className="text-white/80 text-sm">الوصف</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="وصف مختصر عن الأنمي..."
          rows={2}
          className="bg-[#111] border-purple-800 text-white placeholder:text-white/30 resize-none"
          data-ocid="admin.anime-description.textarea"
        />
      </div>
      <Button
        type="submit"
        disabled={addAnime.isPending}
        className="bg-purple-700 hover:bg-purple-600 gap-2"
        data-ocid="admin.anime.submit_button"
      >
        {addAnime.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Plus className="h-4 w-4" />
        )}
        إضافة الأنمي
      </Button>
    </form>
  );
}

function AddEpisodeForm({
  adminPassword,
  animes,
}: {
  adminPassword: string;
  animes: AdminAnime[];
}) {
  const [animeId, setAnimeId] = useState("");
  const [episodeNumber, setEpisodeNumber] = useState("");
  const [title, setTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [subtitleText, setSubtitleText] = useState("");
  const [subtitleUrl, setSubtitleUrl] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [description, setDescription] = useState("");
  const addEpisode = useAddAdminEpisode();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!animeId || !videoUrl.trim() || !episodeNumber) {
      toast.error("الأنمي، رقم الحلقة، ورابط الفيديو مطلوبة");
      return;
    }
    try {
      const result = await addEpisode.mutateAsync({
        animeId,
        episodeNumber: Number.parseInt(episodeNumber),
        title,
        videoUrl,
        subtitleText,
        subtitleUrl,
        thumbnail,
        description,
        adminPassword,
      });
      if (result.__kind__ === "success") {
        toast.success("تم إضافة الحلقة بنجاح");
        setEpisodeNumber("");
        setTitle("");
        setVideoUrl("");
        setSubtitleText("");
        setSubtitleUrl("");
        setThumbnail("");
        setDescription("");
      } else if (result.__kind__ === "invalidPassword") {
        toast.error("كلمة المرور غير صحيحة");
      } else {
        toast.error("حدث خطأ أثناء الإضافة");
      }
    } catch {
      toast.error("فشل الاتصال بالخادم");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3" dir="rtl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-white/80 text-sm">الأنمي *</Label>
          <Select value={animeId} onValueChange={setAnimeId}>
            <SelectTrigger
              className="bg-[#111] border-purple-800 text-white"
              data-ocid="admin.episode-anime.select"
            >
              <SelectValue placeholder="اختر الأنمي" />
            </SelectTrigger>
            <SelectContent className="bg-[#1a1a2e] border-purple-800">
              {animes.map((a) => (
                <SelectItem key={a.id} value={a.id} className="text-white">
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-white/80 text-sm">رقم الحلقة *</Label>
          <Input
            type="number"
            min={1}
            value={episodeNumber}
            onChange={(e) => setEpisodeNumber(e.target.value)}
            placeholder="1"
            className="bg-[#111] border-purple-800 text-white placeholder:text-white/30"
            data-ocid="admin.episode-number.input"
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-white/80 text-sm">
          رابط الفيديو * (.m3u8 أو MP4)
        </Label>
        <Input
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="https://server.sanime.net/..."
          className="bg-[#111] border-purple-800 text-white placeholder:text-white/30"
          dir="ltr"
          data-ocid="admin.episode-video.input"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-white/80 text-sm">عنوان الحلقة</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="اختياري"
            className="bg-[#111] border-purple-800 text-white placeholder:text-white/30"
            data-ocid="admin.episode-title.input"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-white/80 text-sm">صورة مصغرة</Label>
          <Input
            value={thumbnail}
            onChange={(e) => setThumbnail(e.target.value)}
            placeholder="https://..."
            className="bg-[#111] border-purple-800 text-white placeholder:text-white/30"
            dir="ltr"
            data-ocid="admin.episode-thumbnail.input"
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-white/80 text-sm">رابط ملف الترجمة (.vtt)</Label>
        <Input
          value={subtitleUrl}
          onChange={(e) => setSubtitleUrl(e.target.value)}
          placeholder="https://... (اختياري)"
          className="bg-[#111] border-purple-800 text-white placeholder:text-white/30"
          dir="ltr"
          data-ocid="admin.episode-subtitle-url.input"
        />
      </div>
      <div className="space-y-1">
        <Label className="text-white/80 text-sm">نص الترجمة (VTT)</Label>
        <Textarea
          value={subtitleText}
          onChange={(e) => setSubtitleText(e.target.value)}
          placeholder="WEBVTT&#10;&#10;00:00:01.000 --> 00:00:04.000&#10;مرحبًا بالعالم"
          rows={3}
          className="bg-[#111] border-purple-800 text-white placeholder:text-white/30 resize-none font-mono text-xs"
          dir="ltr"
          data-ocid="admin.episode-subtitle.textarea"
        />
      </div>
      <div className="space-y-1">
        <Label className="text-white/80 text-sm">وصف الحلقة</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="ملخص مختصر..."
          rows={2}
          className="bg-[#111] border-purple-800 text-white placeholder:text-white/30 resize-none"
          data-ocid="admin.episode-description.textarea"
        />
      </div>
      <Button
        type="submit"
        disabled={addEpisode.isPending}
        className="bg-purple-700 hover:bg-purple-600 gap-2"
        data-ocid="admin.episode.submit_button"
      >
        {addEpisode.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Plus className="h-4 w-4" />
        )}
        إضافة الحلقة
      </Button>
    </form>
  );
}

export default function AdminDashboardPage({
  onBack,
  onPlayEpisode,
}: AdminDashboardPageProps) {
  const [unlocked, setUnlocked] = useState(false);
  const { data: animes = [], isLoading: animesLoading } = useGetAdminAnimes();
  const { data: allEpisodes = [], isLoading: episodesLoading } =
    useGetAllAdminEpisodes();
  const deleteAnime = useDeleteAdminAnime();
  const deleteEpisode = useDeleteAdminEpisode();

  if (!unlocked) {
    return <PasswordGate onUnlock={() => setUnlocked(true)} />;
  }

  const handleDeleteAnime = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الأنمي وجميع حلقاته؟")) return;
    try {
      await deleteAnime.mutateAsync({ id, adminPassword: ADMIN_PASSWORD });
      toast.success("تم الحذف بنجاح");
    } catch {
      toast.error("فشل الحذف");
    }
  };

  const handleDeleteEpisode = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الحلقة؟")) return;
    try {
      await deleteEpisode.mutateAsync({ id, adminPassword: ADMIN_PASSWORD });
      toast.success("تم الحذف بنجاح");
    } catch {
      toast.error("فشل الحذف");
    }
  };

  const episodesByAnime: Record<string, AdminEpisode[]> = {};
  for (const ep of allEpisodes) {
    if (!episodesByAnime[ep.animeId]) episodesByAnime[ep.animeId] = [];
    episodesByAnime[ep.animeId].push(ep);
  }

  return (
    <div
      className="min-h-screen bg-black text-white"
      dir="rtl"
      style={{ fontFamily: "'Cairo', 'Tajawal', sans-serif" }}
    >
      {/* Header */}
      <div className="sticky top-0 z-40 bg-[#0a0a0a] border-b border-purple-900/30 px-4 py-3 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-purple-900/30"
          onClick={onBack}
          data-ocid="admin.button"
        >
          <ArrowRight className="h-5 w-5" />
        </Button>
        <h1 className="font-bold text-lg">لوحة التحكم</h1>
        <Badge className="bg-purple-700/40 text-purple-300 border-purple-700 text-xs">
          مشرف
        </Badge>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        {/* Anime Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-purple-900/30 rounded-lg">
              <Film className="h-5 w-5 text-purple-400" />
            </div>
            <h2 className="text-lg font-bold">إدارة الأنميات</h2>
            <Badge
              variant="outline"
              className="border-purple-700 text-purple-300 text-xs"
            >
              {animes.length}
            </Badge>
          </div>

          <div className="bg-[#0f0f1a] border border-purple-900/30 rounded-xl p-4 mb-4">
            <h3 className="text-sm font-semibold text-white/70 mb-3">
              إضافة أنمي جديد
            </h3>
            <AddAnimeForm adminPassword={ADMIN_PASSWORD} />
          </div>

          {animesLoading ? (
            <div
              className="flex items-center justify-center py-8"
              data-ocid="admin.anime.loading_state"
            >
              <Loader2 className="h-6 w-6 text-purple-500 animate-spin" />
            </div>
          ) : animes.length === 0 ? (
            <div
              className="text-center py-8 text-white/40"
              data-ocid="admin.anime.empty_state"
            >
              لا توجد أنميات بعد
            </div>
          ) : (
            <div className="space-y-2">
              {animes.map((anime, idx) => (
                <div
                  key={anime.id}
                  className="flex items-center gap-3 bg-[#0f0f1a] border border-purple-900/20 rounded-lg p-3"
                  data-ocid={`admin.anime.item.${idx + 1}`}
                >
                  {anime.imageUrl && (
                    <img
                      src={anime.imageUrl}
                      alt={anime.name}
                      className="w-10 h-14 object-cover rounded shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{anime.name}</p>
                    <Badge className="bg-purple-900/40 text-purple-300 border-purple-800 text-xs mt-0.5">
                      {anime.genre}
                    </Badge>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-red-400 hover:bg-red-900/20 hover:text-red-300 shrink-0"
                    onClick={() => handleDeleteAnime(anime.id)}
                    data-ocid={`admin.anime.delete_button.${idx + 1}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        <Separator className="bg-purple-900/30" />

        {/* Episodes Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-purple-900/30 rounded-lg">
              <Tv className="h-5 w-5 text-purple-400" />
            </div>
            <h2 className="text-lg font-bold">إدارة الحلقات</h2>
            <Badge
              variant="outline"
              className="border-purple-700 text-purple-300 text-xs"
            >
              {allEpisodes.length}
            </Badge>
          </div>

          <div className="bg-[#0f0f1a] border border-purple-900/30 rounded-xl p-4 mb-4">
            <h3 className="text-sm font-semibold text-white/70 mb-3">
              إضافة حلقة جديدة
            </h3>
            {animes.length === 0 ? (
              <p className="text-white/40 text-sm">
                أضف أنمي أولاً قبل إضافة الحلقات
              </p>
            ) : (
              <AddEpisodeForm adminPassword={ADMIN_PASSWORD} animes={animes} />
            )}
          </div>

          {episodesLoading ? (
            <div
              className="flex items-center justify-center py-8"
              data-ocid="admin.episode.loading_state"
            >
              <Loader2 className="h-6 w-6 text-purple-500 animate-spin" />
            </div>
          ) : allEpisodes.length === 0 ? (
            <div
              className="text-center py-8 text-white/40"
              data-ocid="admin.episode.empty_state"
            >
              لا توجد حلقات بعد
            </div>
          ) : (
            <div className="space-y-4">
              {animes
                .filter((a) => episodesByAnime[a.id]?.length > 0)
                .map((anime) => (
                  <div key={anime.id}>
                    <h4 className="text-sm font-semibold text-purple-300 mb-2 pr-1">
                      {anime.name}
                    </h4>
                    <div className="space-y-1.5">
                      {(episodesByAnime[anime.id] || [])
                        .sort(
                          (a, b) =>
                            Number(a.episodeNumber) - Number(b.episodeNumber),
                        )
                        .map((ep, idx) => (
                          <div
                            key={ep.id}
                            className="flex items-center gap-3 bg-[#0f0f1a] border border-purple-900/20 rounded-lg px-3 py-2"
                            data-ocid={`admin.episode.item.${idx + 1}`}
                          >
                            <span className="text-xs text-purple-400 w-8 shrink-0 text-center">
                              #{Number(ep.episodeNumber)}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm truncate">
                                {ep.title ||
                                  `الحلقة ${Number(ep.episodeNumber)}`}
                              </p>
                              <p
                                className="text-xs text-white/30 truncate"
                                dir="ltr"
                              >
                                {ep.videoUrl}
                              </p>
                            </div>
                            {onPlayEpisode && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-purple-400 hover:bg-purple-900/30 shrink-0 text-xs h-7"
                                onClick={() => onPlayEpisode(ep, animes)}
                                data-ocid={`admin.episode.secondary_button.${idx + 1}`}
                              >
                                تشغيل
                              </Button>
                            )}
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-red-400 hover:bg-red-900/20 hover:text-red-300 shrink-0 h-8 w-8"
                              onClick={() => handleDeleteEpisode(ep.id)}
                              data-ocid={`admin.episode.delete_button.${idx + 1}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

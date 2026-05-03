import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useExtendedSettings } from "../hooks/useExtendedSettings";
import { saveWatchHistory } from "../hooks/useHomeSections";
import type { AdminEpisode } from "../types/adminTypes";
import {
  downloadEpisodeBlob,
  isDirectDownloadUrl,
  saveDownloadRecord,
} from "../utils/download";
import { addNotification } from "../utils/notifications";

interface EpisodePlayerPageProps {
  episode: AdminEpisode;
  allEpisodes: AdminEpisode[];
  animeName: string;
  onBack: () => void;
  onSelectEpisode: (ep: AdminEpisode) => void;
}

function loadHlsJs(): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if ((window as { Hls?: unknown }).Hls) {
      resolve((window as { Hls?: unknown }).Hls);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js";
    script.onload = () => resolve((window as { Hls?: unknown }).Hls);
    script.onerror = () =>
      reject(
        new Error(
          "\u0641\u0634\u0644 \u062a\u062d\u0645\u064a\u0644 \u0645\u0643\u062a\u0628\u0629 HLS",
        ),
      );
    document.head.appendChild(script);
  });
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function isHlsUrl(url: string): boolean {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    return pathname.endsWith(".m3u8") || url.includes("/hls/");
  } catch {
    return false;
  }
}

export default function EpisodePlayerPage({
  episode,
  allEpisodes,
  animeName,
  onBack,
  onSelectEpisode,
}: EpisodePlayerPageProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<unknown>(null);
  const hideControlsRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [bufferPercent, setBufferPercent] = useState(0);
  const [showDownloadConfirm, setShowDownloadConfirm] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);

  const { settings: extSettings } = useExtendedSettings();

  const sortedEpisodes = [...allEpisodes].sort(
    (a, b) => Number(a.episodeNumber) - Number(b.episodeNumber),
  );
  const currentIndex = sortedEpisodes.findIndex((e) => e.id === episode.id);
  const prevEpisode =
    currentIndex > 0 ? sortedEpisodes[currentIndex - 1] : null;
  const nextEpisode =
    currentIndex < sortedEpisodes.length - 1
      ? sortedEpisodes[currentIndex + 1]
      : null;

  // Setup HLS or direct MP4
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsLoading(true);
    setHasError(false);
    setCurrentTime(0);
    setDuration(0);
    setBufferPercent(0);

    // iOS: prevent external player unless user chose it
    if (!extSettings.useExternalPlayer) {
      video.setAttribute("webkit-playsinline", "true");
      video.setAttribute("playsinline", "true");
      video.setAttribute("x-webkit-airplay", "deny");
      video.setAttribute(
        "controlslist",
        "nodownload nofullscreen noremoteplayback",
      );
      video.disablePictureInPicture = true;
    }
    (video as HTMLVideoElement & { referrerPolicy: string }).referrerPolicy =
      "no-referrer";
    video.crossOrigin = "anonymous";

    if (hlsRef.current) {
      const hls = hlsRef.current as { destroy: () => void };
      hls.destroy();
      hlsRef.current = null;
    }

    const url = episode.videoUrl;

    const setupVideo = async () => {
      if (isHlsUrl(url)) {
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = url;
          video.load();
        } else {
          try {
            const Hls = await loadHlsJs();
            const HlsClass = Hls as {
              isSupported: () => boolean;
              Events: { MANIFEST_PARSED: string; ERROR: string };
              new (opts: { startLevel: number }): {
                loadSource: (url: string) => void;
                attachMedia: (v: HTMLVideoElement) => void;
                destroy: () => void;
                on: (
                  event: string,
                  cb: (e: unknown, d: unknown) => void,
                ) => void;
              };
            };
            if (HlsClass.isSupported()) {
              const hls = new HlsClass({ startLevel: -1 });
              hlsRef.current = hls;
              hls.loadSource(url);
              hls.attachMedia(video);
              hls.on(HlsClass.Events.MANIFEST_PARSED, () => {
                video.play().catch(() => {});
              });
              hls.on(HlsClass.Events.ERROR, (_: unknown, data: unknown) => {
                const d = data as { fatal: boolean };
                if (d.fatal) {
                  setHasError(true);
                  setIsLoading(false);
                }
              });
            } else {
              setHasError(true);
              setIsLoading(false);
            }
          } catch {
            setHasError(true);
            setIsLoading(false);
          }
        }
      } else {
        video.src = url;
        video.load();
        video.play().catch(() => {});
      }
    };

    setupVideo();

    return () => {
      if (hlsRef.current) {
        const hls = hlsRef.current as { destroy: () => void };
        hls.destroy();
        hlsRef.current = null;
      }
    };
  }, [episode.videoUrl, extSettings.useExternalPlayer]);

  // Apply playback speed from settings
  useEffect(() => {
    const video = videoRef.current;
    if (video && extSettings.playbackSpeed) {
      video.playbackRate = extSettings.playbackSpeed;
      setPlaybackSpeed(extSettings.playbackSpeed);
    }
  }, [extSettings.playbackSpeed]);

  // Save to watch history on episode change
  // biome-ignore lint/correctness/useExhaustiveDependencies: episode.id is the stable identity key
  useEffect(() => {
    saveWatchHistory({
      animeId: episode.animeId,
      animeName,
      animeImage: episode.thumbnail || "",
      episodeNumber: Number(episode.episodeNumber),
      watchedAt: new Date().toISOString(),
    });
  }, [episode.id]);

  // Setup subtitle tracks
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (episode.subtitleText) {
      const blob = new Blob([episode.subtitleText], { type: "text/vtt" });
      const blobUrl = URL.createObjectURL(blob);
      const track = document.createElement("track");
      track.kind = "subtitles";
      track.src = blobUrl;
      track.srclang = "ar";
      track.label = "\u0639\u0631\u0628\u064a";
      track.default = true;
      video.appendChild(track);
      return () => {
        URL.revokeObjectURL(blobUrl);
      };
    }
  }, [episode.subtitleText]);

  // Video event handlers
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (video.buffered.length > 0 && video.duration > 0) {
        try {
          let maxBuf = 0;
          for (let i = 0; i < video.buffered.length; i++) {
            if (video.buffered.start(i) <= video.currentTime) {
              maxBuf = Math.max(maxBuf, video.buffered.end(i));
            }
          }
          setBufferPercent((maxBuf / video.duration) * 100);
        } catch {
          /* ignore */
        }
      }
    };
    const onLoadedMetadata = () => {
      setDuration(video.duration);
      setIsLoading(false);
    };
    const onPlay = () => {
      setIsPlaying(true);
      setIsLoading(false);
    };
    const onPause = () => setIsPlaying(false);
    const onWaiting = () => setIsLoading(true);
    const onCanPlay = () => setIsLoading(false);
    const onError = () => {
      setHasError(true);
      setIsLoading(false);
      setIsPlaying(false);
    };

    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("canplay", onCanPlay);
    video.addEventListener("error", onError);

    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("canplay", onCanPlay);
      video.removeEventListener("error", onError);
    };
  }, []);

  // Fullscreen tracking
  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Controls auto-hide
  const resetControlsTimeout = useCallback(() => {
    if (hideControlsRef.current) clearTimeout(hideControlsRef.current);
    setShowControls(true);
    hideControlsRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      if (hideControlsRef.current) clearTimeout(hideControlsRef.current);
    };
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (isPlaying) v.pause();
    else v.play().catch(() => {});
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    if (isMuted) {
      v.volume = volume || 0.5;
      setIsMuted(false);
    } else {
      v.volume = 0;
      setIsMuted(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const val = Number.parseFloat(e.target.value);
    v.currentTime = val;
    setCurrentTime(val);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const val = Number.parseFloat(e.target.value);
    v.volume = val;
    setVolume(val);
    setIsMuted(val === 0);
  };

  const handleSpeedChange = (speed: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = speed;
    setPlaybackSpeed(speed);
    setShowSpeedMenu(false);
  };

  const toggleFullscreen = async () => {
    const c = containerRef.current;
    if (!c) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await c.requestFullscreen();
    } catch {
      /* ignore */
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(
        "\u062a\u0645 \u0646\u0633\u062e \u0627\u0644\u0631\u0627\u0628\u0637",
      );
    } catch {
      toast.error(
        "\u062a\u0639\u0630\u0651\u0631 \u0646\u0633\u062e \u0627\u0644\u0631\u0627\u0628\u0637",
      );
    }
  };

  const handleRetry = () => {
    const v = videoRef.current;
    if (!v) return;
    setHasError(false);
    setIsLoading(true);
    if (hlsRef.current) {
      const hls = hlsRef.current as { destroy: () => void };
      hls.destroy();
      hlsRef.current = null;
    }
    v.load();
    v.play().catch(() => {});
  };

  const handleOpenExternal = () => {
    window.open(episode.videoUrl, "_blank", "noopener,noreferrer");
  };

  const handleDownloadClick = () => {
    if (!isDirectDownloadUrl(episode.videoUrl)) {
      toast.error(
        "\u0647\u0630\u0627 \u0627\u0644\u0645\u0635\u062f\u0631 \u0644\u0627 \u064a\u062f\u0639\u0645 \u0627\u0644\u062a\u0646\u0632\u064a\u0644 \u0627\u0644\u0645\u0628\u0627\u0634\u0631",
      );
      return;
    }
    setShowDownloadConfirm(true);
  };

  const handleDownloadConfirm = async () => {
    setShowDownloadConfirm(false);
    setDownloadProgress(0);
    const filename = `${animeName}-E${episode.episodeNumber}.mp4`;
    const result = await downloadEpisodeBlob(episode.videoUrl, filename, (p) =>
      setDownloadProgress(p),
    );
    setDownloadProgress(null);
    if (result.success) {
      const record = {
        id: `${episode.animeId}-${episode.episodeNumber}-${Date.now()}`,
        animeId: episode.animeId,
        animeName,
        episodeNumber: Number(episode.episodeNumber),
        episodeTitle: episode.title,
        downloadDate: Date.now(),
      };
      saveDownloadRecord(record);
      addNotification({
        type: "download_complete",
        title: "\u062a\u0645 \u0627\u0644\u062a\u0646\u0632\u064a\u0644",
        body: `${animeName} - \u0627\u0644\u062d\u0644\u0642\u0629 ${episode.episodeNumber}`,
      });
      toast.success(
        "\u062a\u0645 \u0627\u0644\u062a\u0646\u0632\u064a\u0644 \u0628\u0646\u062c\u0627\u062d",
      );
    } else {
      toast.error(
        result.error ||
          "\u0641\u0634\u0644 \u0627\u0644\u062a\u0646\u0632\u064a\u0644",
      );
    }
  };

  const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div
      className="min-h-screen bg-black text-white flex flex-col"
      dir="rtl"
      style={{ fontFamily: "'Cairo', 'Tajawal', sans-serif" }}
    >
      {/* Back Header */}
      {!isFullscreen && (
        <div className="flex items-center gap-3 px-4 py-3 bg-[#0a0a0a] border-b border-purple-900/30">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-purple-900/30"
            onClick={onBack}
            data-ocid="episode-player.button"
          >
            <ArrowRight className="h-5 w-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-purple-400 truncate font-cairo">
              {animeName}
            </p>
            <p className="text-sm font-bold truncate font-cairo">
              \u0627\u0644\u062d\u0644\u0642\u0629{" "}
              {Number(episode.episodeNumber)}
              {episode.title ? ` \u2014 ${episode.title}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {/* External player toggle */}
            {extSettings.useExternalPlayer && (
              <Button
                variant="ghost"
                size="sm"
                className="text-white/60 hover:text-purple-300 hover:bg-purple-900/30 text-xs font-cairo h-8 px-2"
                onClick={handleOpenExternal}
                data-ocid="episode-player.secondary_button"
                title="\u0641\u062a\u062d \u0628\u0645\u0634\u063a\u0651\u0644 \u062e\u0627\u0631\u062c\u064a"
              >
                <ExternalLink className="h-3.5 w-3.5 ml-1" />
                \u062e\u0627\u0631\u062c\u064a
              </Button>
            )}
            {/* Download button */}
            <Button
              variant="ghost"
              size="icon"
              className="text-white/60 hover:text-purple-300 hover:bg-purple-900/30 h-9 w-9 relative"
              onClick={handleDownloadClick}
              data-ocid="episode-player.upload_button"
              title="\u062a\u0646\u0632\u064a\u0644 \u0627\u0644\u062d\u0644\u0642\u0629"
            >
              {downloadProgress !== null ? (
                <span
                  className="text-[9px] font-bold font-cairo"
                  style={{ color: "oklch(0.72 0.22 298)" }}
                >
                  {downloadProgress}%
                </span>
              ) : (
                <Download className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-purple-900/30 h-9 w-9"
              onClick={handleShare}
              data-ocid="episode-player.secondary_button"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Download Confirm Dialog */}
      {showDownloadConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          style={{ direction: "rtl" }}
        >
          <div
            className="w-full max-w-sm rounded-2xl overflow-hidden p-6 space-y-4"
            style={{
              background: "oklch(0.1 0.04 290)",
              border: "1px solid oklch(0.28 0.12 292 / 0.5)",
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "oklch(0.45 0.22 295 / 0.15)" }}
              >
                <Download
                  className="h-5 w-5"
                  style={{ color: "oklch(0.72 0.22 298)" }}
                />
              </div>
              <div>
                <h3 className="text-base font-bold font-cairo text-white">
                  \u062a\u0646\u0632\u064a\u0644
                  \u0627\u0644\u062d\u0644\u0642\u0629
                </h3>
                <p className="text-xs text-white/50 font-cairo">
                  {animeName} - \u0627\u0644\u062d\u0644\u0642\u0629{" "}
                  {Number(episode.episodeNumber)}
                </p>
              </div>
            </div>
            <div
              className="text-xs text-white/60 font-cairo leading-relaxed p-3 rounded-xl"
              style={{ background: "oklch(0.08 0.03 285 / 0.5)" }}
            >
              \u26a0\ufe0f \u0647\u0630\u0627
              \u0627\u0644\u0645\u062d\u062a\u0648\u0649
              \u0644\u0644\u0627\u0633\u062a\u062e\u062f\u0627\u0645
              \u0627\u0644\u0634\u062e\u0635\u064a \u0641\u0642\u0637.
              \u062c\u0645\u064a\u0639 \u062d\u0642\u0648\u0642
              \u0627\u0644\u0646\u0634\u0631
              \u0645\u062d\u0641\u0648\u0638\u0629
              \u0644\u0623\u0635\u062d\u0627\u0628\u0647\u0627.
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowDownloadConfirm(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-cairo transition-all"
                style={{
                  background: "oklch(0.12 0.04 285)",
                  color: "oklch(0.65 0.1 290)",
                  border: "1px solid oklch(0.25 0.08 290 / 0.5)",
                }}
                data-ocid="episode-player.cancel_button"
              >
                \u0625\u0644\u063a\u0627\u0621
              </button>
              <button
                type="button"
                onClick={handleDownloadConfirm}
                className="flex-1 py-2.5 rounded-xl text-sm font-cairo text-white transition-all"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.40 0.20 293), oklch(0.55 0.26 298))",
                }}
                data-ocid="episode-player.confirm_button"
              >
                \u062a\u0646\u0632\u064a\u0644
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Container */}
      <div
        ref={containerRef}
        className="relative bg-black w-full aspect-video max-h-[60vh]"
        onMouseMove={resetControlsTimeout}
        onClick={resetControlsTimeout}
        onKeyDown={resetControlsTimeout}
        role="presentation"
      >
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          preload="auto"
          playsInline
          disablePictureInPicture
          // @ts-ignore non-standard iOS attribute
          webkitplaysInline="true"
          onClick={togglePlay}
          onKeyDown={(e) => e.key === " " && togglePlay()}
        >
          {episode.subtitleUrl && (
            <track
              kind="subtitles"
              src={episode.subtitleUrl}
              srcLang="ar"
              label="\u0639\u0631\u0628\u064a"
              default
            />
          )}
          <track kind="captions" />
        </video>

        {/* Loading */}
        {isLoading && !hasError && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 z-20 gap-3"
            data-ocid="episode-player.loading_state"
          >
            <Loader2 className="h-12 w-12 text-purple-500 animate-spin" />
            <span className="text-white/70 text-sm font-cairo">
              \u062c\u0627\u0631\u064d
              \u0627\u0644\u062a\u062d\u0645\u064a\u0644...
            </span>
          </div>
        )}

        {/* Error */}
        {hasError && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-black/90 z-30 flex-col gap-4"
            data-ocid="episode-player.error_state"
          >
            <AlertCircle className="h-14 w-14 text-red-500" />
            <p className="text-white text-lg font-bold font-cairo">
              \u062a\u0639\u0630\u0651\u0631 \u062a\u0634\u063a\u064a\u0644
              \u0627\u0644\u0641\u064a\u062f\u064a\u0648
            </p>
            <p className="text-white/50 text-sm font-cairo">
              \u062a\u062d\u0642\u0642 \u0645\u0646
              \u0627\u0644\u0631\u0627\u0628\u0637 \u0623\u0648
              \u062c\u0631\u0651\u0628 \u0644\u0627\u062d\u0642\u0627\u064b
            </p>
            <div className="flex gap-3">
              <Button
                onClick={handleRetry}
                className="bg-purple-700 hover:bg-purple-600 gap-2 font-cairo"
                data-ocid="episode-player.primary_button"
              >
                <RotateCw className="h-4 w-4" />
                \u0625\u0639\u0627\u062f\u0629
                \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629
              </Button>
              <Button
                onClick={handleOpenExternal}
                variant="outline"
                className="gap-2 font-cairo border-white/20 text-white/80 hover:bg-white/10"
                data-ocid="episode-player.secondary_button"
              >
                <ExternalLink className="h-4 w-4" />
                \u062e\u0627\u0631\u062c\u064a
              </Button>
            </div>
          </div>
        )}

        {/* Play/Pause center */}
        {!isPlaying && !hasError && !isLoading && (
          <button
            type="button"
            className="absolute inset-0 flex items-center justify-center z-10 bg-transparent border-0"
            onClick={togglePlay}
          >
            <div className="bg-black/50 rounded-full p-5">
              <Play className="h-12 w-12 text-white" />
            </div>
          </button>
        )}

        {/* Controls overlay */}
        <div
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/70 to-transparent p-4 transition-opacity duration-300 z-20 ${
            showControls ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* Progress bar */}
          <div className="relative mb-3">
            <div
              className="absolute h-1 bg-purple-500/40 rounded-full top-1/2 -translate-y-1/2 pointer-events-none transition-all duration-300"
              style={{ width: `${bufferPercent}%`, left: 0 }}
            />
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer relative [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-500"
              data-ocid="episode-player.editor"
            />
            <div className="flex justify-between text-xs text-white/70 mt-1">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Buttons row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {prevEpisode && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-white hover:bg-white/20 h-8 w-8"
                  onClick={() => onSelectEpisode(prevEpisode)}
                  data-ocid="episode-player.pagination_prev"
                >
                  <SkipBack className="h-4 w-4" />
                </Button>
              )}
              <Button
                size="icon"
                variant="ghost"
                className="text-white hover:bg-white/20 h-9 w-9"
                onClick={togglePlay}
                data-ocid="episode-player.toggle"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5" />
                )}
              </Button>
              {nextEpisode && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-white hover:bg-white/20 h-8 w-8"
                  onClick={() => onSelectEpisode(nextEpisode)}
                  data-ocid="episode-player.pagination_next"
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              )}
              <Button
                size="icon"
                variant="ghost"
                className="text-white hover:bg-white/20 h-8 w-8"
                onClick={toggleMute}
                data-ocid="episode-player.secondary_button"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </Button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
              />
            </div>

            <div className="flex items-center gap-2">
              {/* Speed */}
              <div className="relative">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-white/80 hover:bg-white/20 text-xs h-8 px-2 font-cairo"
                  onClick={() => setShowSpeedMenu((p) => !p)}
                  data-ocid="episode-player.button"
                >
                  {playbackSpeed}x
                </Button>
                {showSpeedMenu && (
                  <div className="absolute bottom-full left-0 mb-1 bg-[#1a1a2e] border border-purple-800 rounded-lg overflow-hidden z-50 min-w-[80px]">
                    {SPEEDS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`w-full px-3 py-1.5 text-sm text-right hover:bg-purple-900/50 font-cairo ${
                          playbackSpeed === s
                            ? "text-purple-400 font-bold"
                            : "text-white"
                        }`}
                        onClick={() => handleSpeedChange(s)}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Fullscreen */}
              <Button
                size="icon"
                variant="ghost"
                className="text-white hover:bg-white/20 h-8 w-8"
                onClick={toggleFullscreen}
                data-ocid="episode-player.button"
              >
                {isFullscreen ? (
                  <Minimize className="h-4 w-4" />
                ) : (
                  <Maximize className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Below player */}
      {!isFullscreen && (
        <div className="flex flex-col lg:flex-row gap-4 p-4 flex-1">
          {/* Episode info */}
          <div className="flex-1 space-y-4">
            <div className="bg-[#0f0f1a] border border-purple-900/30 rounded-xl p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h2 className="text-lg font-bold text-white font-cairo">
                    \u0627\u0644\u062d\u0644\u0642\u0629{" "}
                    {Number(episode.episodeNumber)}
                    {episode.title ? ` \u2014 ${episode.title}` : ""}
                  </h2>
                  <p className="text-sm text-purple-400 mt-1 font-cairo">
                    {animeName}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0 flex-wrap">
                  {prevEpisode && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-purple-700 text-purple-300 hover:bg-purple-900/30 gap-1 text-xs font-cairo"
                      onClick={() => onSelectEpisode(prevEpisode)}
                      data-ocid="episode-player.pagination_prev"
                    >
                      <ChevronRight className="h-3 w-3" />
                      \u0627\u0644\u0633\u0627\u0628\u0642\u0629
                    </Button>
                  )}
                  {nextEpisode && (
                    <Button
                      size="sm"
                      className="bg-purple-700 hover:bg-purple-600 gap-1 text-xs font-cairo"
                      onClick={() => onSelectEpisode(nextEpisode)}
                      data-ocid="episode-player.pagination_next"
                    >
                      \u0627\u0644\u062a\u0627\u0644\u064a\u0629
                      <ChevronLeft className="h-3 w-3" />
                    </Button>
                  )}
                  {/* Open external player button */}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-white/40 hover:text-white/80 hover:bg-white/10 gap-1 text-xs font-cairo"
                    onClick={handleOpenExternal}
                    data-ocid="episode-player.secondary_button"
                    title="\u0641\u062a\u062d \u0628\u0645\u0634\u063a\u0651\u0644 \u062e\u0627\u0631\u062c\u064a"
                  >
                    <ExternalLink className="h-3 w-3" />
                    \u062e\u0627\u0631\u062c\u064a
                  </Button>
                </div>
              </div>
              {episode.description && (
                <p className="text-sm text-white/70 leading-relaxed font-cairo">
                  {episode.description}
                </p>
              )}
              <p className="text-xs text-white/40 mt-3 font-cairo">
                \u0623\u064f\u0636\u064a\u0641 \u0641\u064a:{" "}
                {new Date(
                  Number(episode.createdAt) / 1_000_000,
                ).toLocaleDateString("ar-SA")}
              </p>
            </div>
          </div>

          {/* Episodes list sidebar */}
          <div className="w-full lg:w-72 shrink-0">
            <h3 className="text-sm font-bold text-white/80 mb-2 px-1 font-cairo">
              \u062d\u0644\u0642\u0627\u062a {animeName}
            </h3>
            <ScrollArea className="h-72 lg:h-[400px]">
              <div className="space-y-2 pl-1">
                {sortedEpisodes.map((ep, idx) => {
                  const isActive = ep.id === episode.id;
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      className={`w-full flex items-center gap-3 p-3 rounded-lg text-right transition-all duration-200 ${
                        isActive
                          ? "bg-purple-800/60 border-r-2 border-purple-400"
                          : "bg-[#0f0f1a] border border-transparent hover:border-purple-800/50 hover:bg-purple-900/20"
                      }`}
                      onClick={() => onSelectEpisode(ep)}
                      data-ocid={`episode-player.item.${idx + 1}`}
                    >
                      {ep.thumbnail ? (
                        <img
                          src={ep.thumbnail}
                          alt=""
                          className="w-14 h-9 object-cover rounded shrink-0"
                        />
                      ) : (
                        <div
                          className="w-14 h-9 rounded flex items-center justify-center shrink-0"
                          style={{
                            background: isActive
                              ? "linear-gradient(135deg, oklch(0.35 0.2 293), oklch(0.5 0.25 298))"
                              : "oklch(0.18 0.08 290 / 0.5)",
                          }}
                        >
                          <span
                            className={`text-xs font-bold font-cairo ${
                              isActive ? "text-white" : "text-purple-400"
                            }`}
                          >
                            {Number(ep.episodeNumber)}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-xs font-medium truncate font-cairo ${
                            isActive ? "text-purple-300" : "text-white/80"
                          }`}
                        >
                          \u0627\u0644\u062d\u0644\u0642\u0629{" "}
                          {Number(ep.episodeNumber)}
                        </p>
                        {ep.title && (
                          <p className="text-xs text-white/40 truncate mt-0.5 font-cairo">
                            {ep.title}
                          </p>
                        )}
                      </div>
                      {isActive && (
                        <div className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0 animate-pulse" />
                      )}
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          </div>
        </div>
      )}
    </div>
  );
}

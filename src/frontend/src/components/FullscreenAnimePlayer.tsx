import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCw,
  Settings,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useExtendedSettings } from "../hooks/useExtendedSettings";
import {
  useGetPlaybackPosition,
  useUpsertPlaybackPosition,
} from "../hooks/usePlaybackPosition";
import { useProgressiveVideo } from "../hooks/useProgressiveVideo";
import { openInNewTab } from "../utils/download";
import { applySubtitleDelay, parseVttCues } from "../utils/subtitles";
import {
  getVideoPlaybackInfo,
  isHlsUrl,
  prepareEmbedUrl,
} from "../utils/videoPlayback";
import PlayerSettingsMenu from "./PlayerSettingsMenu";

// Dynamically load hls.js from CDN
function loadHlsJs(): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if ((window as { Hls?: unknown }).Hls) {
      resolve((window as { Hls?: unknown }).Hls);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js";
    script.onload = () => resolve((window as { Hls?: unknown }).Hls);
    script.onerror = () => reject(new Error("فشل تحميل مكتبة HLS"));
    document.head.appendChild(script);
  });
}

interface FullscreenAnimePlayerProps {
  videoUrl: string;
  title: string;
  subtitles?: { url: string; label: string; language: string }[];
  qualityOptions?: { url: string; label: string }[];
  onNextEpisode?: () => void;
  animeId?: string;
  episodeId?: string;
  onClose: () => void;
}

export default function FullscreenAnimePlayer({
  videoUrl,
  title,
  subtitles = [],
  qualityOptions = [],
  onNextEpisode,
  animeId,
  episodeId,
  onClose,
}: FullscreenAnimePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<unknown>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState(0);
  const [subtitleSize, setSubtitleSize] = useState(100);
  const [subtitleDelay, setSubtitleDelay] = useState(0);
  const [processedSubtitles, setProcessedSubtitles] = useState<
    typeof subtitles
  >([]);
  const [playbackError, setPlaybackError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const hideControlsTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const { settings, updateSettings } = useExtendedSettings();
  const [playbackSpeed, setPlaybackSpeed] = useState(
    settings.playbackSpeed || 1,
  );

  const { data: savedPosition } = useGetPlaybackPosition(
    animeId || "",
    episodeId || "",
  );
  const savePositionMutation = useUpsertPlaybackPosition();
  const lastSaveTimeRef = useRef<number>(0);

  const playbackInfo = getVideoPlaybackInfo(videoUrl);

  const handleMaxRetriesReached = useCallback(() => {
    setPlaybackError(true);
    toast.error("تعذّر تشغيل الفيديو. تحقق من الرابط أو جرّب لاحقاً");
  }, []);

  const { bufferPercent, isStalled, resetRetry } = useProgressiveVideo({
    videoRef,
    onMaxRetriesReached: handleMaxRetriesReached,
  });

  // ─── Setup HLS or direct MP4 ──────────────────────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video || playbackInfo.type !== "direct") return;

    setPlaybackError(false);

    // iOS inline playback attributes
    video.setAttribute("webkit-playsinline", "true");
    video.setAttribute("x-webkit-airplay", "deny");
    video.setAttribute("playsinline", "true");
    video.setAttribute(
      "controlslist",
      "nodownload nofullscreen noremoteplayback",
    );
    (video as HTMLVideoElement & { referrerPolicy: string }).referrerPolicy =
      "no-referrer";
    video.crossOrigin = "anonymous";

    // Destroy previous HLS instance before setting up new one
    if (hlsRef.current) {
      const hls = hlsRef.current as { destroy: () => void };
      hls.destroy();
      hlsRef.current = null;
    }

    const setupSource = async () => {
      if (isHlsUrl(videoUrl)) {
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = videoUrl;
          video.load();
          video.play().catch(() => {});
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
              hls.loadSource(videoUrl);
              hls.attachMedia(video);
              hls.on(HlsClass.Events.MANIFEST_PARSED, () => {
                video.play().catch(() => {});
              });
              hls.on(HlsClass.Events.ERROR, (_: unknown, data: unknown) => {
                const d = data as { fatal: boolean };
                if (d.fatal) {
                  setPlaybackError(true);
                  toast.error(
                    "فشل تشغيل الفيديو. يرجى المحاولة مرة أخرى أو اختيار جودة مختلفة.",
                  );
                }
              });
            }
          } catch {
            setPlaybackError(true);
          }
        }
      } else {
        // Direct MP4
        video.src = videoUrl;
        video.load();
        video.play().catch((err) => {
          console.log("Autoplay blocked on mount:", err);
        });
      }
    };

    setupSource();

    return () => {
      if (hlsRef.current) {
        const hls = hlsRef.current as { destroy: () => void };
        hls.destroy();
        hlsRef.current = null;
      }
    };
  }, [videoUrl, playbackInfo.type]);

  // Track fullscreen state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (settings.playbackSpeed && videoRef.current) {
      setPlaybackSpeed(settings.playbackSpeed);
      videoRef.current.playbackRate = settings.playbackSpeed;
    }
  }, [settings.playbackSpeed]);

  useEffect(() => {
    if (
      savedPosition &&
      videoRef.current &&
      Number(savedPosition.seconds) > 5
    ) {
      videoRef.current.currentTime = Number(savedPosition.seconds);
    }
  }, [savedPosition]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || playbackInfo.type !== "direct") return;

    const handleTimeUpdate = () => {
      const now = Date.now();
      if (animeId && episodeId && now - lastSaveTimeRef.current > 5000) {
        savePositionMutation.mutate({
          animeId,
          episodeId,
          seconds: Math.floor(video.currentTime),
        });
        lastSaveTimeRef.current = now;
      }
      setCurrentTime(video.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setPlaybackError(false);
    };

    const handlePause = () => setIsPlaying(false);

    const handleError = () => {
      setPlaybackError(true);
      setIsPlaying(false);
      toast.error(
        "فشل تشغيل الفيديو. يرجى المحاولة مرة أخرى أو اختيار جودة مختلفة.",
      );
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("error", handleError);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("error", handleError);
    };
  }, [animeId, episodeId, savePositionMutation, playbackInfo.type]);

  useEffect(() => {
    if (subtitleDelay === 0) {
      setProcessedSubtitles(subtitles);
      return;
    }

    const processSubtitles = async () => {
      const processed = await Promise.all(
        subtitles.map(async (sub) => {
          try {
            const response = await fetch(sub.url);
            const vttText = await response.text();
            const cues = parseVttCues(vttText);
            const delayedVtt = applySubtitleDelay(cues, subtitleDelay);
            const blob = new Blob([delayedVtt], { type: "text/vtt" });
            const url = URL.createObjectURL(blob);
            return { ...sub, url };
          } catch {
            return sub;
          }
        }),
      );
      setProcessedSubtitles(processed);
    };

    processSubtitles();
  }, [subtitles, subtitleDelay]);

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) video.pause();
    else video.play();
  };

  const handleVolumeChange = (value: number[]) => {
    const video = videoRef.current;
    if (!video) return;
    const newVolume = value[0];
    video.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isMuted) {
      video.volume = volume || 0.5;
      setIsMuted(false);
    } else {
      video.volume = 0;
      setIsMuted(true);
    }
  };

  const handleSeek = (value: number[]) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = value[0];
    setCurrentTime(value[0]);
  };

  const handlePlaybackSpeedChange = (speed: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = speed;
    setPlaybackSpeed(speed);
    updateSettings({ playbackSpeed: speed });
  };

  const handleQualityChange = (index: number) => {
    if (!qualityOptions[index]) return;
    const video = videoRef.current;
    const savedTime = video?.currentTime ?? 0;
    const wasPlaying = video ? !video.paused : false;

    setSelectedQuality(index);
    resetRetry();

    // Destroy current HLS before switching
    if (hlsRef.current) {
      const hls = hlsRef.current as { destroy: () => void };
      hls.destroy();
      hlsRef.current = null;
    }

    // The videoUrl prop change will trigger the setup effect
    // Here we just record intent; parent should update videoUrl via qualityOptions
    if (video) {
      const onLoadedMetadata = () => {
        video.currentTime = savedTime;
        if (wasPlaying) video.play().catch(() => {});
        video.removeEventListener("loadedmetadata", onLoadedMetadata);
      };
      video.addEventListener("loadedmetadata", onLoadedMetadata);
      video.src = qualityOptions[index].url;
      video.load();
    }
  };

  const toggleFullscreen = async () => {
    const container = containerRef.current;
    if (!container) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await container.requestFullscreen();
      }
    } catch {
      // ignore
    }
  };

  const handleRetry = () => {
    const video = videoRef.current;
    if (!video) return;
    setPlaybackError(false);
    resetRetry();
    video.load();
    video.play().catch(() => {});
  };

  const handleOpenExternal = () => {
    openInNewTab(videoUrl);
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const resetHideControlsTimeout = () => {
    if (hideControlsTimeoutRef.current) {
      clearTimeout(hideControlsTimeoutRef.current);
    }
    setShowControls(true);
    hideControlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black flex items-center justify-center"
      onMouseMove={resetHideControlsTimeout}
      onClick={resetHideControlsTimeout}
      onKeyDown={resetHideControlsTimeout}
      role="presentation"
    >
      {/* Close Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4 z-50 text-white hover:bg-white/20 rounded-full"
        onClick={onClose}
        data-ocid="player.close_button"
      >
        <X className="h-6 w-6" />
      </Button>

      {/* Direct video (MP4 or HLS) */}
      {playbackInfo.type === "direct" && (
        <>
          <video
            ref={videoRef}
            className="w-full h-full object-contain"
            preload="auto"
            playsInline
            disablePictureInPicture
            // @ts-ignore – non-standard iOS attribute
            webkitplaysInline="true"
            onClick={togglePlayPause}
            onKeyDown={(e) => {
              if (e.key === " ") togglePlayPause();
            }}
          >
            <track kind="captions" />
            {processedSubtitles.map((sub) => (
              <track
                key={`${sub.language}-${sub.label}`}
                kind="subtitles"
                src={sub.url}
                srcLang={sub.language}
                label={sub.label}
              />
            ))}
          </video>

          {/* Stall buffering indicator */}
          {isStalled && !playbackError && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  <div className="w-14 h-14 rounded-full border-4 border-purple-500/30 border-t-purple-500 animate-spin" />
                  <Loader2
                    className="absolute inset-0 m-auto h-6 w-6 text-purple-400 animate-spin"
                    style={{ animationDirection: "reverse" }}
                  />
                </div>
                <span className="text-white/80 text-sm font-cairo bg-black/60 rounded-full px-4 py-1">
                  جارٍ التحميل...
                </span>
              </div>
            </div>
          )}

          {/* Playback Error */}
          {playbackError && (
            <div
              className="absolute inset-0 flex items-center justify-center bg-black/90 z-40"
              data-ocid="player.error_state"
            >
              <div className="text-center space-y-4 p-6">
                <AlertCircle className="h-16 w-16 text-destructive mx-auto" />
                <h3 className="text-xl font-semibold text-white font-cairo">
                  تعذّر تشغيل الفيديو
                </h3>
                <p className="text-white/50 font-cairo">
                  تحقق من الرابط أو جرّب لاحقاً
                </p>
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={handleRetry}
                    className="gap-2 bg-purple-700 hover:bg-purple-600"
                    data-ocid="player.primary_button"
                  >
                    <RotateCw className="h-4 w-4" />
                    إعادة المحاولة
                  </Button>
                  <Button
                    onClick={handleOpenExternal}
                    variant="outline"
                    className="gap-2"
                    data-ocid="player.secondary_button"
                  >
                    <ExternalLink className="h-4 w-4" />
                    فتح في تبويب جديد
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Play/Pause Overlay */}
          {!isPlaying && !playbackError && (
            <button
              type="button"
              className="absolute inset-0 flex items-center justify-center cursor-pointer z-20 bg-transparent border-0"
              onClick={togglePlayPause}
            >
              <div className="bg-black/50 rounded-full p-6">
                <Play className="h-16 w-16 text-white" />
              </div>
            </button>
          )}

          {/* Controls */}
          <div
            className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-6 transition-opacity duration-300 z-30 ${
              showControls ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="mb-4">
              <div className="relative">
                <div
                  className="absolute top-1/2 left-0 h-1 bg-purple-500/40 rounded-full -translate-y-1/2 z-0 pointer-events-none transition-all duration-300"
                  style={{ width: `${bufferPercent}%` }}
                />
                <Slider
                  value={[currentTime]}
                  max={duration || 100}
                  step={0.1}
                  onValueChange={handleSeek}
                  className="cursor-pointer relative z-10"
                />
              </div>
              <div className="flex justify-between text-sm text-white mt-2">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-white hover:bg-white/20"
                  onClick={togglePlayPause}
                  data-ocid="player.toggle"
                >
                  {isPlaying ? (
                    <Pause className="h-6 w-6" />
                  ) : (
                    <Play className="h-6 w-6" />
                  )}
                </Button>

                {onNextEpisode && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-white hover:bg-white/20"
                    onClick={onNextEpisode}
                    data-ocid="player.pagination_next"
                  >
                    <SkipForward className="h-6 w-6" />
                  </Button>
                )}

                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-white hover:bg-white/20"
                    onClick={toggleMute}
                    data-ocid="player.secondary_button"
                  >
                    {isMuted ? (
                      <VolumeX className="h-6 w-6" />
                    ) : (
                      <Volume2 className="h-6 w-6" />
                    )}
                  </Button>
                  <div className="w-24">
                    <Slider
                      value={[isMuted ? 0 : volume]}
                      max={1}
                      step={0.01}
                      onValueChange={handleVolumeChange}
                      className="cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-white/80 max-w-md truncate font-cairo">
                  {title}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-white hover:bg-white/20"
                  onClick={() => setSettingsOpen(true)}
                  data-ocid="player.open_modal_button"
                >
                  <Settings className="h-6 w-6" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-white hover:bg-white/20"
                  onClick={toggleFullscreen}
                  title={
                    isFullscreen ? "الخروج من وضع ملء الشاشة" : "ملء الشاشة"
                  }
                  data-ocid="player.button"
                >
                  {isFullscreen ? (
                    <Minimize className="h-6 w-6" />
                  ) : (
                    <Maximize className="h-6 w-6" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}

      {playbackInfo.type === "embed" && playbackInfo.embedUrl && (
        <div className="relative w-full h-full">
          <iframe
            src={prepareEmbedUrl(playbackInfo.embedUrl)}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={title}
          />
        </div>
      )}

      {playbackInfo.type === "external" && (
        <div className="relative w-full h-full flex items-center justify-center">
          <div className="text-center space-y-4 p-6">
            <AlertCircle className="h-16 w-16 text-yellow-500 mx-auto" />
            <h3 className="text-xl font-semibold text-white font-cairo">
              هذا المصدر لا يمكن تشغيله داخل التطبيق
            </h3>
            <p className="text-white/50 font-cairo">
              يتطلب هذا المصدر فتح تبويب جديد في المتصفح
            </p>
            <Button
              onClick={handleOpenExternal}
              className="gap-2 bg-purple-700 hover:bg-purple-600"
              data-ocid="player.primary_button"
            >
              <ExternalLink className="h-4 w-4" />
              فتح في تبويب جديد
            </Button>
          </div>
        </div>
      )}

      <PlayerSettingsMenu
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        playbackSpeed={playbackSpeed}
        onPlaybackSpeedChange={handlePlaybackSpeedChange}
        qualityOptions={qualityOptions}
        selectedQuality={selectedQuality}
        onQualityChange={handleQualityChange}
        subtitleSize={subtitleSize}
        onSubtitleSizeChange={setSubtitleSize}
        subtitleDelay={subtitleDelay}
        onSubtitleDelayChange={setSubtitleDelay}
      />
    </div>
  );
}

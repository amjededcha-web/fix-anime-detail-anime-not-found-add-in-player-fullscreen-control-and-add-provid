import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import {
  ExternalLink,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useExtendedSettings } from "../hooks/useExtendedSettings";
import { useProgressiveVideo } from "../hooks/useProgressiveVideo";
import { isHlsUrl } from "../utils/videoPlayback";
import VideoPlayerSettingsMenu from "./VideoPlayerSettingsMenu";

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

interface VideoPlayerProps {
  src: string;
  title: string;
  onClose?: () => void;
  onError?: () => void;
  qualityOptions?: { url: string; label: string }[];
}

export default function VideoPlayer({
  src,
  title,
  onError,
  qualityOptions = [],
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<unknown>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState(0);
  const [currentSrc, setCurrentSrc] = useState(src);

  const { settings, updateSettings } = useExtendedSettings();
  const [playbackSpeed, setPlaybackSpeed] = useState(
    settings.playbackSpeed || 1,
  );

  // ─── Apply all necessary iOS/CORS attributes ─────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Force inline playback — prevents iOS from opening native player
    video.setAttribute("playsinline", "true");
    video.setAttribute("webkit-playsinline", "true");
    video.setAttribute("x-webkit-airplay", "deny");
    video.disablePictureInPicture = true;
    video.setAttribute(
      "controlslist",
      "nodownload nofullscreen noremoteplayback",
    );

    // Referrer + CORS for cross-origin video servers (e.g. server.sanime.net)
    (video as HTMLVideoElement & { referrerPolicy: string }).referrerPolicy =
      "no-referrer";
    video.crossOrigin = "anonymous";

    // Lock Safari to inline mode
    type IOSVideo = HTMLVideoElement & {
      webkitPresentationMode?: string;
      webkitSetPresentationMode?: (mode: string) => void;
    };
    const iosVideo = video as IOSVideo;
    if (typeof iosVideo.webkitSetPresentationMode === "function") {
      try {
        iosVideo.webkitSetPresentationMode("inline");
      } catch {
        // Only works after user interaction on some iOS versions
      }
    }
  }, []);

  // ─── Setup HLS or direct MP4 source ─────────────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsLoading(true);
    setHasError(false);

    // Destroy previous HLS instance if any
    if (hlsRef.current) {
      const hls = hlsRef.current as { destroy: () => void };
      hls.destroy();
      hlsRef.current = null;
    }

    const setupSource = async () => {
      if (isHlsUrl(currentSrc)) {
        // Try native HLS first (Safari)
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = currentSrc;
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
              hls.loadSource(currentSrc);
              hls.attachMedia(video);
              hls.on(HlsClass.Events.MANIFEST_PARSED, () => {
                video.play().catch(() => setAutoplayBlocked(true));
              });
              hls.on(HlsClass.Events.ERROR, (_: unknown, data: unknown) => {
                const d = data as { fatal: boolean };
                if (d.fatal) {
                  setHasError(true);
                  setIsLoading(false);
                  if (onError) onError();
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
        // Direct MP4 / other media: set src directly on the element
        video.src = currentSrc;
        video.load();
        video.play().catch(() => setAutoplayBlocked(true));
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
  }, [currentSrc, onError]);

  const handleMaxRetriesReached = useCallback(() => {
    setHasError(true);
    if (onError) onError();
  }, [onError]);

  const { bufferPercent, isStalled, resetRetry } = useProgressiveVideo({
    videoRef,
    onMaxRetriesReached: handleMaxRetriesReached,
  });

  // Apply playback speed from settings
  useEffect(() => {
    const video = videoRef.current;
    if (video && settings.playbackSpeed) {
      video.playbackRate = settings.playbackSpeed;
      setPlaybackSpeed(settings.playbackSpeed);
    }
  }, [settings.playbackSpeed]);

  // Update src when prop changes
  useEffect(() => {
    if (src !== currentSrc) {
      setHasError(false);
      setAutoplayBlocked(false);
      setCurrentSrc(src);
      setSelectedQuality(0);
      resetRetry();
    }
  }, [src, currentSrc, resetRetry]);

  // Track fullscreen state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Video event listeners
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleDurationChange = () => setDuration(video.duration);
    const handleLoadedData = () => setIsLoading(false);
    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);
    const handlePlay = () => {
      setIsPlaying(true);
      setAutoplayBlocked(false);
      setIsLoading(false);
    };
    const handlePause = () => setIsPlaying(false);
    const handleError = () => {
      setIsLoading(false);
      setHasError(true);
      if (onError) onError();
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("durationchange", handleDurationChange);
    video.addEventListener("loadeddata", handleLoadedData);
    video.addEventListener("waiting", handleWaiting);
    video.addEventListener("canplay", handleCanPlay);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("error", handleError);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("durationchange", handleDurationChange);
      video.removeEventListener("loadeddata", handleLoadedData);
      video.removeEventListener("waiting", handleWaiting);
      video.removeEventListener("canplay", handleCanPlay);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("error", handleError);
    };
  }, [onError]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
    } else {
      try {
        await video.play();
        setAutoplayBlocked(false);
      } catch {
        setAutoplayBlocked(true);
      }
    }
  };

  const handleManualPlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      await video.play();
      setAutoplayBlocked(false);
      setIsPlaying(true);
    } catch {
      // ignore
    }
  };

  const handleRetry = () => {
    const video = videoRef.current;
    if (!video) return;
    setHasError(false);
    setIsLoading(true);
    resetRetry();
    // Re-trigger the source setup
    setCurrentSrc((s) => `${s}`);
    video.load();
    video.addEventListener(
      "loadeddata",
      () => {
        video.play().catch(() => setAutoplayBlocked(true));
      },
      { once: true },
    );
  };

  const handleOpenExternal = () => {
    window.open(currentSrc, "_blank", "noopener,noreferrer");
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (value: number[]) => {
    const video = videoRef.current;
    if (!video) return;
    const newVolume = value[0];
    video.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const handleSeek = (value: number[]) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = value[0];
    setCurrentTime(value[0]);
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

  const handlePlaybackSpeedChange = (speed: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = speed;
    setPlaybackSpeed(speed);
    updateSettings({ playbackSpeed: speed });
  };

  const handleQualityChange = (index: number) => {
    const video = videoRef.current;
    if (!video || !qualityOptions[index]) return;

    // Save time to restore after quality switch (no pause)
    const savedTime = video.currentTime;
    const wasPlaying = !video.paused;

    setSelectedQuality(index);
    resetRetry();

    const newSrc = qualityOptions[index].url;

    // Destroy HLS if switching away
    if (hlsRef.current) {
      const hls = hlsRef.current as { destroy: () => void };
      hls.destroy();
      hlsRef.current = null;
    }

    const onLoadedMetadata = () => {
      video.currentTime = savedTime;
      if (wasPlaying) video.play().catch(() => {});
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
    };
    video.addEventListener("loadedmetadata", onLoadedMetadata);

    setCurrentSrc(newSrc);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <>
      <Card className="w-full shadow-2xl overflow-hidden border-none">
        <CardContent className="p-0 relative">
          <div
            ref={containerRef}
            className="relative bg-black group"
            onMouseEnter={() => setShowControls(true)}
            onMouseLeave={() => setShowControls(false)}
          >
            {/* Video Element — src is set imperatively via useEffect */}
            <video
              ref={videoRef}
              className="w-full aspect-video object-contain"
              preload="auto"
              playsInline
              disablePictureInPicture
              // @ts-ignore – non-standard iOS attribute
              webkitplaysInline="true"
              onClick={togglePlay}
              onKeyDown={(e) => {
                if (e.key === " ") togglePlay();
              }}
            >
              <track kind="captions" />
            </video>

            {/* Loading */}
            {isLoading && !hasError && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/60"
                data-ocid="videoplayer.loading_state"
              >
                <Loader2 className="h-12 w-12 text-purple-400 animate-spin mb-2" />
                <span className="text-white/70 text-sm font-cairo">
                  جارٍ التحميل...
                </span>
              </div>
            )}

            {/* Stall indicator */}
            {isStalled && !isLoading && !hasError && (
              <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/70 rounded-full px-3 py-1.5 text-white/80 text-xs">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span className="font-cairo">جارٍ التحميل...</span>
              </div>
            )}

            {/* Error Overlay */}
            {hasError && (
              <div
                className="absolute inset-0 flex items-center justify-center bg-black/90"
                data-ocid="videoplayer.error_state"
              >
                <div className="text-center space-y-4 p-6">
                  <div className="text-red-400 text-lg font-semibold font-cairo">
                    تعذّر تشغيل الفيديو
                  </div>
                  <p className="text-white/50 text-sm font-cairo">
                    تحقق من الرابط أو جرّب لاحقاً
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Button
                      onClick={handleRetry}
                      variant="default"
                      className="gap-2 bg-purple-700 hover:bg-purple-600"
                      data-ocid="videoplayer.primary_button"
                    >
                      <RotateCcw className="h-4 w-4" />
                      إعادة المحاولة
                    </Button>
                    <Button
                      onClick={handleOpenExternal}
                      variant="outline"
                      className="gap-2"
                      data-ocid="videoplayer.secondary_button"
                    >
                      <ExternalLink className="h-4 w-4" />
                      فتح في تبويب جديد
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Autoplay Blocked */}
            {autoplayBlocked && !isPlaying && !isLoading && !hasError && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                <Button
                  size="lg"
                  className="h-20 w-20 rounded-full bg-purple-700 hover:bg-purple-600"
                  onClick={handleManualPlay}
                  data-ocid="videoplayer.primary_button"
                >
                  <Play className="h-10 w-10" />
                </Button>
              </div>
            )}

            {/* Play/Pause Overlay */}
            {!isPlaying && !isLoading && !autoplayBlocked && !hasError && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <Button
                  size="lg"
                  className="h-20 w-20 rounded-full bg-purple-700/80 hover:bg-purple-600"
                  onClick={togglePlay}
                  data-ocid="videoplayer.toggle"
                >
                  <Play className="h-10 w-10" />
                </Button>
              </div>
            )}

            {/* Controls */}
            <div
              className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 transition-opacity duration-300 ${
                showControls ? "opacity-100" : "opacity-0"
              }`}
            >
              {/* Progress Bar */}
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
                <div className="flex justify-between text-xs text-white mt-1">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-white hover:bg-white/20"
                    onClick={togglePlay}
                    data-ocid="videoplayer.toggle"
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5" />
                    ) : (
                      <Play className="h-5 w-5" />
                    )}
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-white hover:bg-white/20"
                      onClick={toggleMute}
                      data-ocid="videoplayer.button"
                    >
                      {isMuted ? (
                        <VolumeX className="h-5 w-5" />
                      ) : (
                        <Volume2 className="h-5 w-5" />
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
                  <span className="text-sm text-white/80 max-w-xs truncate font-cairo">
                    {title}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-white hover:bg-white/20"
                    onClick={() => setSettingsOpen(true)}
                    title="الإعدادات"
                    data-ocid="videoplayer.open_modal_button"
                  >
                    <Settings className="h-5 w-5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-white hover:bg-white/20"
                    onClick={toggleFullscreen}
                    title={isFullscreen ? "الخروج من ملء الشاشة" : "ملء الشاشة"}
                    data-ocid="videoplayer.button"
                  >
                    {isFullscreen ? (
                      <Minimize className="h-5 w-5" />
                    ) : (
                      <Maximize className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <VideoPlayerSettingsMenu
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        playbackSpeed={playbackSpeed}
        onPlaybackSpeedChange={handlePlaybackSpeedChange}
        qualityOptions={qualityOptions}
        selectedQuality={selectedQuality}
        onQualityChange={handleQualityChange}
      />
    </>
  );
}

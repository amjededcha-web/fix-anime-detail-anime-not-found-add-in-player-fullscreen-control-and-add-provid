import { AlertTriangle, ExternalLink, Play, RefreshCw, X } from "lucide-react";
import React, { useState, useCallback } from "react";
import { sanitizeVideoUrl } from "../utils/videoUrlSanitizer";
import VideoPlayerErrorBoundary from "./VideoPlayerErrorBoundary";

interface EpisodePlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string | null | undefined;
  title?: string;
  onOpenFullscreen?: () => void;
}

export default function EpisodePlayerModal({
  isOpen,
  onClose,
  videoUrl,
  title,
  onOpenFullscreen,
}: EpisodePlayerModalProps) {
  const [retryKey, setRetryKey] = useState(0);
  const [embedError, setEmbedError] = useState(false);
  const [embedLoaded, setEmbedLoaded] = useState(false);

  const urlResult = sanitizeVideoUrl(videoUrl);

  const handleRetry = useCallback(() => {
    setRetryKey((prev) => prev + 1);
    setEmbedError(false);
    setEmbedLoaded(false);
  }, []);

  const handleClose = useCallback(() => {
    setEmbedError(false);
    setEmbedLoaded(false);
    onClose();
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      onClick={handleClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") handleClose();
      }}
      role="presentation"
      dir="rtl"
    >
      <div
        className="w-full max-w-2xl rounded-2xl overflow-hidden glass-dark border border-border/50 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          e.stopPropagation();
        }}
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/30">
          <div className="flex items-center gap-2">
            <Play
              className="w-4 h-4"
              style={{ color: "oklch(0.85 0.14 75)" }}
            />
            <h3 className="font-semibold text-foreground text-sm font-cairo line-clamp-1">
              {title || "مشغل الحلقة"}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {onOpenFullscreen && (
              <button
                type="button"
                onClick={onOpenFullscreen}
                className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all hover:brightness-110 active:scale-95"
                style={{
                  background: "oklch(0.75 0.14 75 / 0.15)",
                  color: "oklch(0.85 0.14 75)",
                  border: "1px solid oklch(0.75 0.14 75 / 0.3)",
                }}
              >
                ملء الشاشة
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Player Area */}
        <div className="relative bg-black" style={{ aspectRatio: "16/9" }}>
          {!urlResult.isValid ? (
            // Invalid URL Error State
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6">
              <div className="w-14 h-14 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center">
                <AlertTriangle className="w-7 h-7 text-destructive" />
              </div>
              <div className="text-center">
                <h4 className="text-foreground font-semibold mb-1">
                  الفيديو غير متوفر
                </h4>
                <p className="text-muted-foreground text-sm">
                  {urlResult.error || "تعذر تحميل الفيديو. الرابط غير صالح."}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRetry}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-foreground text-sm font-medium transition-all hover:bg-secondary/80 active:scale-95"
              >
                <RefreshCw className="w-4 h-4" />
                <span>إعادة المحاولة</span>
              </button>
            </div>
          ) : urlResult.type === "direct" ? (
            // Direct Video
            <VideoPlayerErrorBoundary
              onRetry={handleRetry}
              videoUrl={urlResult.sanitizedUrl || ""}
            >
              <video
                key={retryKey}
                src={urlResult.sanitizedUrl || ""}
                controls
                className="w-full h-full"
                onError={() => setEmbedError(true)}
                playsInline
              >
                <track kind="captions" />
              </video>
              {embedError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 bg-black/90">
                  <AlertTriangle className="w-10 h-10 text-destructive" />
                  <div className="text-center">
                    <h4 className="text-foreground font-semibold mb-1">
                      تعذر تشغيل الفيديو
                    </h4>
                    <p className="text-muted-foreground text-sm">
                      حدث خطأ أثناء تحميل الفيديو
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-foreground text-sm font-medium transition-all hover:bg-secondary/80 active:scale-95"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>إعادة المحاولة</span>
                    </button>
                    <a
                      href={urlResult.sanitizedUrl || ""}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all active:scale-95"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.85 0.14 75), oklch(0.65 0.16 65))",
                        color: "oklch(0.08 0.005 240)",
                      }}
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>فتح خارجياً</span>
                    </a>
                  </div>
                </div>
              )}
            </VideoPlayerErrorBoundary>
          ) : (
            // Embed / External
            <VideoPlayerErrorBoundary
              onRetry={handleRetry}
              videoUrl={urlResult.sanitizedUrl || ""}
            >
              {!embedLoaded && !embedError && (
                <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
                    <p className="text-muted-foreground text-sm">
                      جاري التحميل...
                    </p>
                  </div>
                </div>
              )}
              {embedError ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 bg-black">
                  <AlertTriangle className="w-10 h-10 text-destructive" />
                  <div className="text-center">
                    <h4 className="text-foreground font-semibold mb-1">
                      تعذر تحميل المشغل
                    </h4>
                    <p className="text-muted-foreground text-sm">
                      قد يكون المصدر محجوباً أو غير متاح
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-foreground text-sm font-medium transition-all hover:bg-secondary/80 active:scale-95"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>إعادة المحاولة</span>
                    </button>
                    <a
                      href={urlResult.sanitizedUrl || ""}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all active:scale-95"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.85 0.14 75), oklch(0.65 0.16 65))",
                        color: "oklch(0.08 0.005 240)",
                      }}
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>فتح خارجياً</span>
                    </a>
                  </div>
                </div>
              ) : (
                <iframe
                  key={retryKey}
                  src={urlResult.sanitizedUrl || ""}
                  title="مشغل الفيديو"
                  className="w-full h-full"
                  allowFullScreen
                  allow="autoplay; fullscreen; picture-in-picture"
                  onLoad={() => setEmbedLoaded(true)}
                  onError={() => setEmbedError(true)}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
                />
              )}
            </VideoPlayerErrorBoundary>
          )}
        </div>
      </div>
    </div>
  );
}

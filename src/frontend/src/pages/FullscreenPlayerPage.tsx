import { useEffect, useRef } from "react";
import FullscreenAnimePlayer from "../components/FullscreenAnimePlayer";

interface FullscreenPlayerPageProps {
  videoUrl: string;
  title: string;
  subtitles?: { url: string; label: string; language: string }[];
  qualityOptions?: { url: string; label: string }[];
  onNextEpisode?: () => void;
  animeId?: string;
  episodeId?: string;
  onClose: () => void;
}

export default function FullscreenPlayerPage({
  videoUrl,
  title,
  subtitles,
  qualityOptions,
  onNextEpisode,
  animeId,
  episodeId,
  onClose,
}: FullscreenPlayerPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const requestFullscreen = async () => {
      try {
        if (container.requestFullscreen) {
          await container.requestFullscreen();
        }
      } catch (err) {
        console.log("Fullscreen request failed:", err);
      }
    };

    const lockOrientation = async () => {
      try {
        const screen = window.screen as Screen & {
          orientation?: {
            lock?: (orientation: string) => Promise<void>;
          };
        };

        if (screen.orientation?.lock) {
          await screen.orientation.lock("landscape");
        }
      } catch (err) {
        console.log("Orientation lock failed:", err);
      }
    };

    requestFullscreen();
    lockOrientation();

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        onClose();
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, [onClose]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-screen h-screen bg-black z-[9999] overflow-hidden"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100vw",
        height: "100vh",
        margin: 0,
        padding: 0,
      }}
    >
      <FullscreenAnimePlayer
        videoUrl={videoUrl}
        title={title}
        subtitles={subtitles}
        qualityOptions={qualityOptions}
        onNextEpisode={onNextEpisode}
        animeId={animeId}
        episodeId={episodeId}
        onClose={onClose}
      />
    </div>
  );
}

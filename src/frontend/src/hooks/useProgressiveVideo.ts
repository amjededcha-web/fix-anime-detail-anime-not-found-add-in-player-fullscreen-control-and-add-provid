import { useCallback, useEffect, useRef, useState } from "react";

const RETRY_DELAYS = [1000, 2000, 4000, 8000, 16000];
const MAX_RETRIES = 5;
const STALL_TIMEOUT_MS = 3000;

interface UseProgressiveVideoOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onMaxRetriesReached?: () => void;
}

interface UseProgressiveVideoResult {
  bufferPercent: number;
  retryCount: number;
  isStalled: boolean;
  resetRetry: () => void;
}

export function useProgressiveVideo({
  videoRef,
  onMaxRetriesReached,
}: UseProgressiveVideoOptions): UseProgressiveVideoResult {
  const [bufferPercent, setBufferPercent] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [isStalled, setIsStalled] = useState(false);

  const retryCountRef = useRef(0);
  const stallTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const savedTimeRef = useRef(0);
  const isRetryingRef = useRef(false);

  const clearStallTimer = useCallback(() => {
    if (stallTimerRef.current !== undefined) {
      clearTimeout(stallTimerRef.current);
      stallTimerRef.current = undefined;
    }
  }, []);

  const clearRetryTimer = useCallback(() => {
    if (retryTimerRef.current !== undefined) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = undefined;
    }
  }, []);

  const resetRetry = useCallback(() => {
    retryCountRef.current = 0;
    isRetryingRef.current = false;
    setRetryCount(0);
    setIsStalled(false);
    clearStallTimer();
    clearRetryTimer();
  }, [clearStallTimer, clearRetryTimer]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateBuffer = () => {
      if (!video.duration || video.duration === 0) return;
      if (video.buffered.length > 0) {
        try {
          const bufferedEnd = video.buffered.end(video.buffered.length - 1);
          setBufferPercent((bufferedEnd / video.duration) * 100);
        } catch {
          // buffered ranges can throw if out of sync
        }
      }
    };

    const doRetry = () => {
      if (retryCountRef.current >= MAX_RETRIES) {
        setIsStalled(false);
        isRetryingRef.current = false;
        onMaxRetriesReached?.();
        return;
      }

      if (isRetryingRef.current) return;
      isRetryingRef.current = true;

      const delay =
        RETRY_DELAYS[retryCountRef.current] ??
        RETRY_DELAYS[RETRY_DELAYS.length - 1];
      retryCountRef.current += 1;
      setRetryCount(retryCountRef.current);

      retryTimerRef.current = setTimeout(() => {
        const v = videoRef.current;
        if (!v) return;

        // Save current playback position before reload
        savedTimeRef.current = v.currentTime;
        const src =
          v.currentSrc || (v as HTMLVideoElement & { src: string }).src;

        const onLoaded = () => {
          v.currentTime = savedTimeRef.current;
          v.removeEventListener("loadedmetadata", onLoaded);
          v.play().catch(() => {});
          isRetryingRef.current = false;
        };

        v.addEventListener("loadedmetadata", onLoaded);

        // For MP4: just reload without changing src
        if (src && !src.includes(".m3u8")) {
          v.load();
        } else {
          v.load();
        }
      }, delay);
    };

    const handleWaiting = () => {
      clearStallTimer();
      setIsStalled(true);

      stallTimerRef.current = setTimeout(() => {
        const v = videoRef.current;
        if (!v) return;
        // Still stalled after timeout — attempt retry
        doRetry();
      }, STALL_TIMEOUT_MS);
    };

    const handleStalled = () => {
      // Also handle 'stalled' event (network stall)
      handleWaiting();
    };

    const handlePlaying = () => {
      clearStallTimer();
      clearRetryTimer();
      setIsStalled(false);
      retryCountRef.current = 0;
      isRetryingRef.current = false;
      setRetryCount(0);
    };

    const handleProgress = () => {
      updateBuffer();
    };

    const handleTimeUpdate = () => {
      updateBuffer();
    };

    video.addEventListener("waiting", handleWaiting);
    video.addEventListener("stalled", handleStalled);
    video.addEventListener("playing", handlePlaying);
    video.addEventListener("progress", handleProgress);
    video.addEventListener("timeupdate", handleTimeUpdate);

    return () => {
      video.removeEventListener("waiting", handleWaiting);
      video.removeEventListener("stalled", handleStalled);
      video.removeEventListener("playing", handlePlaying);
      video.removeEventListener("progress", handleProgress);
      video.removeEventListener("timeupdate", handleTimeUpdate);
      clearStallTimer();
      clearRetryTimer();
    };
  }, [videoRef, onMaxRetriesReached, clearStallTimer, clearRetryTimer]);

  return { bufferPercent, retryCount, isStalled, resetRetry };
}

import { useEffect, useState } from "react";

const ASSETS_TO_PRELOAD = [
  "/assets/generated/developer-splash-bg.dim_1080x1920.png",
  "/assets/generated/developer-logo-transparent.dim_512x512.png",
  "/assets/generated/one-anime-logo-transparent.dim_256x256.png",
  "/assets/generated/welcome-hero.dim_1600x900.png",
];

export function useAssetPreloader() {
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let loadedCount = 0;
    const totalAssets = ASSETS_TO_PRELOAD.length;

    const updateProgress = () => {
      loadedCount++;
      setProgress((loadedCount / totalAssets) * 100);

      if (loadedCount === totalAssets) {
        setIsLoading(false);
      }
    };

    const preloadImage = (src: string) => {
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          updateProgress();
          resolve();
        };
        img.onerror = () => {
          updateProgress();
          resolve();
        };
        img.src = src;
      });
    };

    Promise.all(ASSETS_TO_PRELOAD.map(preloadImage));
  }, []);

  return { isLoading, progress };
}

import React, { useEffect, useState } from "react";

interface BootLoadingScreenProps {
  onComplete?: () => void;
  progress?: number;
  message?: string;
}

export default function BootLoadingScreen({
  onComplete,
  progress: externalProgress,
  message = "جاري التحميل...",
}: BootLoadingScreenProps) {
  const [internalProgress, setInternalProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "done">("loading");
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : `${prev}.`));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const steps = [
      { target: 20, delay: 100 },
      { target: 50, delay: 300 },
      { target: 80, delay: 600 },
      { target: 100, delay: 900 },
    ];
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    for (const { target, delay } of steps) {
      const t = setTimeout(() => {
        setInternalProgress(target);
        if (target === 100) {
          setTimeout(() => {
            setPhase("done");
            setTimeout(() => onComplete?.(), 400);
          }, 300);
        }
      }, delay);
      timeouts.push(t);
    }
    return () => {
      for (const t of timeouts) clearTimeout(t);
    };
  }, [onComplete]);

  const displayProgress =
    externalProgress !== undefined
      ? Math.max(internalProgress, externalProgress)
      : internalProgress;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden transition-opacity duration-500 ${
        phase === "done" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{ background: "oklch(0.04 0.01 285)" }}
    >
      {/* Background glow effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-20"
          style={{
            background:
              "radial-gradient(circle, oklch(0.55 0.26 298) 0%, transparent 70%)",
            filter: "blur(40px)",
          }}
        />
        <div
          className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full opacity-10"
          style={{
            background:
              "radial-gradient(circle, oklch(0.45 0.22 295) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
      </div>

      {/* Animated rings */}
      <div className="relative mb-8">
        <div
          className="absolute rounded-full border-2 opacity-30"
          style={{
            width: "140px",
            height: "140px",
            top: "-20px",
            left: "-20px",
            borderColor: "oklch(0.55 0.26 298)",
            borderTopColor: "transparent",
            animation: "portalSpin 6s linear infinite",
          }}
        />
        <div
          className="absolute rounded-full border-2 opacity-50"
          style={{
            width: "120px",
            height: "120px",
            top: "-10px",
            left: "-10px",
            borderColor: "oklch(0.62 0.30 300)",
            borderBottomColor: "transparent",
            animation: "portalSpin 4s linear infinite reverse",
          }}
        />
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center relative"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.28 0.16 292), oklch(0.45 0.22 295), oklch(0.62 0.30 300))",
            boxShadow:
              "0 0 30px oklch(0.62 0.30 300 / 0.6), 0 0 60px oklch(0.62 0.30 300 / 0.3)",
          }}
        >
          <img
            src="/assets/generated/boot-splash-logo-transparent.dim_512x512.png"
            alt="ZenxAnime"
            className="w-16 h-16 object-contain animate-float"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>
      </div>

      {/* App Name */}
      <h1
        className="font-cairo font-black text-3xl mb-2"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.62 0.30 300), oklch(0.78 0.22 300), oklch(0.62 0.30 300))",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        ZenxAnime
      </h1>
      <p className="text-muted-foreground text-sm mb-8 font-cairo">
        عالم الأنمي بين يديك
      </p>

      {/* Progress Bar */}
      <div className="w-64 mb-4">
        <div
          className="h-1.5 rounded-full overflow-hidden"
          style={{ background: "oklch(0.15 0.04 285)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{
              width: `${displayProgress}%`,
              background:
                "linear-gradient(90deg, oklch(0.45 0.22 295), oklch(0.62 0.30 300))",
              boxShadow: "0 0 8px oklch(0.62 0.30 300 / 0.6)",
            }}
          />
        </div>
      </div>

      <p className="text-muted-foreground text-xs font-cairo">
        {displayProgress < 100 ? `${message}${dots}` : "مرحباً بك!"}
      </p>
    </div>
  );
}

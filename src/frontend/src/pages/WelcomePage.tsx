import { Play, Star, Zap } from "lucide-react";
import React, { useState, useEffect } from "react";

interface WelcomePageProps {
  onGetStarted: () => void;
}

const BG_IMAGES = [
  "/assets/generated/welcome-hero.dim_1600x900.png",
  "/assets/generated/arabic-anime-background.dim_1920x1080.png",
  "/assets/generated/anime-bg-1.dim_1200x800.png",
  "/assets/generated/anime-bg-2.dim_1200x800.png",
  "/assets/generated/anime-bg-3.dim_1200x800.png",
];

export default function WelcomePage({ onGetStarted }: WelcomePageProps) {
  const [currentBg, setCurrentBg] = useState(0);
  const [nextBg, setNextBg] = useState(1);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTransitioning(true);
      setTimeout(() => {
        setCurrentBg((prev) => (prev + 1) % BG_IMAGES.length);
        setNextBg((prev) => (prev + 1) % BG_IMAGES.length);
        setTransitioning(false);
      }, 1000);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      dir="rtl"
    >
      {/* Background Images */}
      <div className="absolute inset-0">
        <img
          src={BG_IMAGES[currentBg]}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${transitioning ? "opacity-0" : "opacity-100"}`}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        <img
          src={BG_IMAGES[nextBg]}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${transitioning ? "opacity-100" : "opacity-0"}`}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        {/* Overlays */}
        <div
          className="absolute inset-0"
          style={{ background: "oklch(0.06 0.004 240 / 0.75)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-lg mx-auto animate-fade-in-up">
        {/* Logo */}
        <div
          className="w-20 h-20 rounded-2xl overflow-hidden mb-6 animate-float"
          style={{ boxShadow: "0 0 30px oklch(0.75 0.14 75 / 0.4)" }}
        >
          <img
            src="/assets/generated/boot-splash-logo-transparent.dim_512x512.png"
            alt="ZenxAnime"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>

        {/* Title */}
        <h1 className="text-5xl sm:text-6xl font-black font-cairo mb-3 text-gold-gradient">
          ZenxAnime
        </h1>

        {/* Subtitle */}
        <p className="text-xl text-foreground/80 font-cairo mb-2">
          عالم الأنمي بين يديك
        </p>
        <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
          اكتشف أفضل الأنمي، تابع حلقاتك المفضلة، وانضم لمجتمع عشاق الأنمي
        </p>

        {/* Features */}
        <div className="flex gap-4 mb-8 flex-wrap justify-center">
          {[
            { icon: Play, text: "مشاهدة سريعة" },
            { icon: Star, text: "أنمي مميز" },
            { icon: Zap, text: "تحديثات فورية" },
          ].map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-1.5 text-sm text-muted-foreground"
            >
              <Icon
                className="w-4 h-4"
                style={{ color: "oklch(0.75 0.14 75)" }}
              />
              <span>{text}</span>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <button
          type="button"
          onClick={onGetStarted}
          className="px-10 py-4 rounded-full text-lg font-bold font-cairo transition-all duration-200 active:scale-95 hover:brightness-110"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.85 0.14 75), oklch(0.65 0.16 65))",
            color: "oklch(0.08 0.005 240)",
            boxShadow: "0 6px 25px oklch(0.75 0.14 75 / 0.4)",
          }}
        >
          استكشف الآن ✦
        </button>

        <p className="mt-4 text-xs text-muted-foreground">
          انضم مجاناً • بدون إعلانات مزعجة
        </p>
      </div>

      {/* Bottom dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
        {BG_IMAGES.map((_, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: static list
            key={i}
            className="rounded-full transition-all duration-300"
            style={{
              width: i === currentBg ? "20px" : "6px",
              height: "6px",
              background:
                i === currentBg
                  ? "oklch(0.85 0.14 75)"
                  : "oklch(0.85 0.14 75 / 0.3)",
            }}
          />
        ))}
      </div>
    </div>
  );
}

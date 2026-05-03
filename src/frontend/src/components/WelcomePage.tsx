import { Play, Sparkles, Star, Tv, Users } from "lucide-react";
import React, { useState, useEffect } from "react";

interface WelcomePageProps {
  onEnter: () => void;
}

const bgImages = [
  "/assets/generated/anime-bg-1.dim_1200x800.png",
  "/assets/generated/anime-bg-2.dim_1200x800.png",
  "/assets/generated/anime-bg-3.dim_1200x800.png",
  "/assets/generated/arabic-anime-background.dim_1920x1080.png",
];

export default function WelcomePage({ onEnter }: WelcomePageProps) {
  const [currentBg, setCurrentBg] = useState(0);
  const [fadeIn, setFadeIn] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setFadeIn(false);
      setTimeout(() => {
        setCurrentBg((prev) => (prev + 1) % bgImages.length);
        setFadeIn(true);
      }, 500);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-black">
      {/* Background */}
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ${fadeIn ? "opacity-40" : "opacity-0"}`}
      >
        <img
          src={bgImages[currentBg]}
          alt="Anime Background"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(0.35 0.18 295) 0%, transparent 70%)",
        }}
      />

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: static list
            key={i}
            className="absolute w-1 h-1 rounded-full opacity-60"
            style={{
              background: "oklch(0.62 0.30 300)",
              left: `${10 + i * 12}%`,
              top: `${20 + (i % 3) * 25}%`,
              animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
              animationDelay: `${i * 0.4}s`,
              boxShadow: "0 0 6px oklch(0.62 0.30 300 / 0.8)",
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-lg">
        {/* Logo */}
        <div
          className="w-24 h-24 rounded-2xl mb-6 flex items-center justify-center animate-float"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.28 0.16 292), oklch(0.55 0.26 298))",
            boxShadow:
              "0 0 40px oklch(0.62 0.30 300 / 0.5), 0 0 80px oklch(0.62 0.30 300 / 0.25)",
          }}
        >
          <img
            src="/assets/generated/zenx-logo.dim_256x256.png"
            alt="ZenxAnime"
            className="w-16 h-16 object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>

        {/* Title */}
        <h1
          className="font-display font-black text-5xl md:text-6xl mb-3"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.62 0.30 300), oklch(0.78 0.22 300), oklch(0.62 0.30 300))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            textShadow: "none",
            filter: "drop-shadow(0 0 20px oklch(0.62 0.30 300 / 0.5))",
          }}
        >
          ZenxAnime
        </h1>

        <p className="text-white/80 text-lg mb-2 font-arabic">
          عالم الأنمي بين يديك
        </p>
        <p className="text-white/50 text-sm mb-10 font-arabic">
          اكتشف أفضل الأنمي، تابع مفضلاتك، وانضم إلى مجتمع المعجبين
        </p>

        {/* Stats */}
        <div className="flex items-center gap-6 mb-10">
          {[
            { icon: <Tv size={16} />, label: "أنمي", value: "1000+" },
            { icon: <Star size={16} />, label: "تقييم", value: "4.9" },
            { icon: <Users size={16} />, label: "مستخدم", value: "50K+" },
          ].map((stat, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static stat list
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: "oklch(0.35 0.18 295 / 0.3)",
                  border: "1px solid oklch(0.45 0.22 295 / 0.4)",
                }}
              >
                <span style={{ color: "oklch(0.75 0.20 300)" }}>
                  {stat.icon}
                </span>
              </div>
              <span className="text-white font-bold text-sm">{stat.value}</span>
              <span className="text-white/50 text-xs">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <button
          type="button"
          onClick={onEnter}
          className="group flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg text-white transition-all duration-300 hover:scale-105"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.40 0.20 293), oklch(0.55 0.26 298), oklch(0.62 0.30 300))",
            boxShadow:
              "0 0 20px oklch(0.62 0.30 300 / 0.5), 0 0 40px oklch(0.62 0.30 300 / 0.25)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              "0 0 30px oklch(0.62 0.30 300 / 0.7), 0 0 60px oklch(0.62 0.30 300 / 0.4)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              "0 0 20px oklch(0.62 0.30 300 / 0.5), 0 0 40px oklch(0.62 0.30 300 / 0.25)";
          }}
        >
          <Play
            size={20}
            className="fill-white group-hover:scale-110 transition-transform"
          />
          <span>استكشف الآن ✦</span>
        </button>
      </div>
    </div>
  );
}

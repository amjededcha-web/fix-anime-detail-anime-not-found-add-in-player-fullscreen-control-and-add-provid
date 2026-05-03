import { ArrowRight, Heart, Loader2, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAniListCharacterById } from "../hooks/useAniListCharacters";
import { useGetCharacter } from "../hooks/useCharacters";

interface CharacterDetailPageProps {
  characterId: string;
  onBack: () => void;
  onNavigateToAnime?: (animeId: string) => void;
}

function isAniListId(id: string): boolean {
  return id.startsWith("anilist-") || /^\d+$/.test(id);
}

function extractNumericId(id: string): number | null {
  if (id.startsWith("anilist-")) {
    const num = Number.parseInt(id.replace("anilist-", ""), 10);
    return Number.isNaN(num) ? null : num;
  }
  const num = Number.parseInt(id, 10);
  return Number.isNaN(num) ? null : num;
}

// AniList character detail view
function AniListCharacterDetail({
  aniListId,
  onBack,
  onNavigateToAnime,
}: {
  aniListId: number;
  onBack: () => void;
  onNavigateToAnime?: (animeId: string) => void;
}) {
  const { character, isLoading, error } = useAniListCharacterById(aniListId);
  const [isLiked, setIsLiked] = useState(false);
  const [likeAnimation, setLikeAnimation] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const descRef = useRef<HTMLParagraphElement>(null);
  const [isDescTruncated, setIsDescTruncated] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: check truncation when character loads
  useEffect(() => {
    if (descRef.current) {
      setIsDescTruncated(
        descRef.current.scrollHeight > descRef.current.clientHeight,
      );
    }
  }, [character]);

  const handleLike = () => {
    setIsLiked((prev) => !prev);
    setLikeAnimation(true);
    setTimeout(() => setLikeAnimation(false), 600);
  };

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background: "linear-gradient(180deg, #0a0015 0%, #0d001f 100%)",
        }}
        data-ocid="characters.loading_state"
      >
        <div className="flex flex-col items-center gap-3">
          <Loader2
            className="h-8 w-8 animate-spin"
            style={{ color: "#a78bfa" }}
          />
          <p className="text-white/40 text-sm">جاري تحميل الشخصية...</p>
        </div>
      </div>
    );
  }

  if (error || !character) {
    return (
      <div
        className="min-h-screen p-4"
        style={{
          background: "linear-gradient(180deg, #0a0015 0%, #0d001f 100%)",
        }}
        data-ocid="characters.error_state"
      >
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-white/70 hover:text-white mb-6 transition-colors p-2"
          data-ocid="characters.secondary_button"
        >
          <ArrowRight size={18} />
          <span className="text-sm">رجوع</span>
        </button>
        <div
          className="p-4 rounded-xl text-center"
          style={{
            backgroundColor: "rgba(220,38,38,0.1)",
            border: "1px solid rgba(220,38,38,0.3)",
          }}
        >
          <p className="text-red-400 text-sm">فشل في تحميل تفاصيل الشخصية</p>
          {error && <p className="text-red-400/60 text-xs mt-1">{error}</p>}
        </div>
      </div>
    );
  }

  const shortDescription =
    character.description.length > 300
      ? `${character.description.slice(0, 300)}...`
      : character.description;

  return (
    <div
      className="min-h-screen pb-24"
      style={{
        background: "linear-gradient(180deg, #0d0d1a 0%, #120404 100%)",
      }}
      dir="rtl"
    >
      {/* Header */}
      <div
        className="sticky top-0 z-40 flex items-center h-14 px-4 gap-3"
        style={{
          backgroundColor: "rgba(10,0,21,0.95)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(109,40,217,0.2)",
        }}
        dir="ltr"
      >
        <button
          type="button"
          onClick={onBack}
          className="flex-shrink-0 p-1.5 rounded-lg transition-colors hover:bg-purple-900/30"
          aria-label="رجوع"
          data-ocid="character_detail.secondary_button"
        >
          <ArrowRight size={20} className="text-white/80" />
        </button>
        <h1
          className="flex-1 text-white font-bold text-sm truncate text-right"
          dir="rtl"
        >
          {character.nameAr}
        </h1>
        {/* Like button in header */}
        <button
          type="button"
          onClick={handleLike}
          className="p-2 rounded-full transition-all duration-200"
          style={{
            backgroundColor: isLiked
              ? "rgba(239,68,68,0.15)"
              : "rgba(109,40,217,0.1)",
          }}
          aria-label="إعجاب"
          data-ocid="character_detail.toggle"
        >
          <Heart
            size={18}
            className={`transition-all duration-300 ${likeAnimation ? "scale-150" : "scale-100"}`}
            style={{
              color: isLiked ? "#ef4444" : "#a78bfa",
              fill: isLiked ? "#ef4444" : "transparent",
            }}
          />
        </button>
      </div>

      {/* Hero image section */}
      <div className="relative">
        {/* Background blur */}
        <div
          className="absolute inset-0 h-72"
          style={{
            backgroundImage: `url(${character.imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center top",
            filter: "blur(24px) brightness(0.3)",
          }}
        />

        <div className="relative z-10 flex flex-col items-center pt-8 pb-6 px-4">
          {/* Character image - large circular */}
          <div
            className="relative rounded-full overflow-hidden shadow-2xl animate-character-card"
            style={{
              width: "160px",
              height: "160px",
              border: "3px solid rgba(109,40,217,0.6)",
              boxShadow:
                "0 0 30px rgba(109,40,217,0.4), 0 8px 32px rgba(0,0,0,0.8)",
            }}
          >
            <img
              src={
                character.imageUrl ||
                "/assets/generated/anime-placeholder.dim_300x400.png"
              }
              alt={character.nameAr}
              className="w-full h-full object-cover object-top"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "/assets/generated/anime-placeholder.dim_300x400.png";
              }}
            />
          </div>

          {/* Names */}
          <h2
            className="text-white font-bold text-2xl mt-4 text-center"
            dir="rtl"
          >
            {character.nameAr}
          </h2>
          {character.nameEn && (
            <p className="text-white/50 text-sm mt-1 text-center" dir="ltr">
              {character.nameEn}
            </p>
          )}

          {/* Role badge + likes */}
          <div className="flex items-center gap-3 mt-3 flex-wrap justify-center">
            <span
              className="px-3 py-1 rounded-full text-xs font-medium"
              style={{
                backgroundColor: "rgba(109,40,217,0.25)",
                color: "#c4b5fd",
                border: "1px solid rgba(109,40,217,0.4)",
              }}
            >
              شخصية رئيسية
            </span>
            <span
              className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium"
              style={{
                backgroundColor: "rgba(239,68,68,0.15)",
                color: "#fca5a5",
                border: "1px solid rgba(239,68,68,0.3)",
              }}
            >
              <Heart size={10} style={{ fill: "#fca5a5", color: "#fca5a5" }} />
              {character.likesFormatted}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 space-y-4">
        {/* Like button */}
        <button
          type="button"
          onClick={handleLike}
          className="w-full py-3 rounded-xl flex items-center justify-center gap-2 font-medium text-sm transition-all duration-300"
          style={{
            background: isLiked
              ? "linear-gradient(135deg, rgba(239,68,68,0.2), rgba(239,68,68,0.3))"
              : "linear-gradient(135deg, rgba(76,29,149,0.4), rgba(109,40,217,0.4))",
            border: isLiked
              ? "1px solid rgba(239,68,68,0.4)"
              : "1px solid rgba(109,40,217,0.3)",
            color: isLiked ? "#fca5a5" : "#c4b5fd",
          }}
          data-ocid="character_detail.primary_button"
        >
          <Heart
            size={16}
            className={`transition-all duration-300 ${likeAnimation ? "scale-125" : "scale-100"}`}
            style={{
              fill: isLiked ? "#ef4444" : "transparent",
              color: isLiked ? "#ef4444" : "#c4b5fd",
            }}
          />
          {isLiked ? "أزلت الإعجاب" : "أعجبني"}
        </button>

        {/* Description card */}
        {character.description && (
          <div
            className="p-4 rounded-2xl"
            style={{
              backgroundColor: "rgba(26,10,46,0.8)",
              border: "1px solid rgba(109,40,217,0.15)",
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Star size={14} style={{ color: "#a78bfa" }} />
              <h3 className="text-white font-semibold text-sm">عن الشخصية</h3>
            </div>
            <p
              ref={descRef}
              className="text-white/70 text-sm leading-relaxed text-right"
              dir="rtl"
              style={{ lineHeight: "1.8" }}
            >
              {showFullDescription ? character.description : shortDescription}
            </p>
            {(isDescTruncated || character.description.length > 300) && (
              <button
                type="button"
                onClick={() => setShowFullDescription((v) => !v)}
                className="mt-2 text-xs font-medium transition-colors"
                style={{ color: "#a78bfa" }}
              >
                {showFullDescription ? "اقرأ أقل ▲" : "اقرأ المزيد ▼"}
              </button>
            )}
          </div>
        )}

        {/* Anime appearances */}
        {character.animeTitles.length > 0 && (
          <div
            className="p-4 rounded-2xl"
            style={{
              backgroundColor: "rgba(26,10,46,0.8)",
              border: "1px solid rgba(109,40,217,0.15)",
            }}
          >
            <h3 className="text-white font-semibold text-sm mb-3" dir="rtl">
              ظهر في
            </h3>
            <div className="flex flex-wrap gap-2" dir="rtl">
              {character.animeTitles.map((title, index) => (
                <button
                  key={`${title.romaji}-${index}`}
                  type="button"
                  onClick={() => onNavigateToAnime?.(title.romaji)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 hover:scale-105"
                  style={{
                    backgroundColor: "rgba(109,40,217,0.2)",
                    color: "#c4b5fd",
                    border: "1px solid rgba(109,40,217,0.3)",
                  }}
                  data-ocid={`character_detail.item.${index + 1}`}
                >
                  {title.romaji}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Motoko (legacy) character detail view
function MotokoCharacterDetail({
  characterId,
  onBack,
  onNavigateToAnime,
}: {
  characterId: string;
  onBack: () => void;
  onNavigateToAnime?: (animeId: string) => void;
}) {
  const { data: character, isLoading, error } = useGetCharacter(characterId);
  const [isLiked, setIsLiked] = useState(false);
  const [likeAnimation, setLikeAnimation] = useState(false);

  const handleLike = () => {
    setIsLiked((prev) => !prev);
    setLikeAnimation(true);
    setTimeout(() => setLikeAnimation(false), 600);
  };

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background: "linear-gradient(180deg, #0a0015 0%, #0d001f 100%)",
        }}
        data-ocid="characters.loading_state"
      >
        <div className="flex flex-col items-center gap-3">
          <Loader2
            className="h-8 w-8 animate-spin"
            style={{ color: "#a78bfa" }}
          />
          <p className="text-white/40 text-sm">جاري تحميل الشخصية...</p>
        </div>
      </div>
    );
  }

  if (error || !character) {
    return (
      <div
        className="min-h-screen p-4"
        style={{
          background: "linear-gradient(180deg, #0a0015 0%, #0d001f 100%)",
        }}
        data-ocid="characters.error_state"
      >
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-white/70 hover:text-white mb-6 transition-colors p-2"
          data-ocid="character_detail.secondary_button"
        >
          <ArrowRight size={18} />
          <span className="text-sm">رجوع</span>
        </button>
        <div
          className="p-4 rounded-xl text-center"
          style={{
            backgroundColor: "rgba(220,38,38,0.1)",
            border: "1px solid rgba(220,38,38,0.3)",
          }}
        >
          <p className="text-red-400 text-sm">فشل في تحميل تفاصيل الشخصية</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen pb-24"
      style={{
        background: "linear-gradient(180deg, #0d0d1a 0%, #120404 100%)",
      }}
      dir="rtl"
    >
      {/* Header */}
      <div
        className="sticky top-0 z-40 flex items-center h-14 px-4 gap-3"
        style={{
          backgroundColor: "rgba(10,0,21,0.95)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(109,40,217,0.2)",
        }}
        dir="ltr"
      >
        <button
          type="button"
          onClick={onBack}
          className="p-1.5 rounded-lg hover:bg-purple-900/30 transition-colors"
          data-ocid="character_detail.secondary_button"
        >
          <ArrowRight size={20} className="text-white/80" />
        </button>
        <h1
          className="flex-1 text-white font-bold text-sm truncate text-right"
          dir="rtl"
        >
          {character.nameAr}
        </h1>
        <button
          type="button"
          onClick={handleLike}
          className="p-2 rounded-full transition-all duration-200"
          style={{
            backgroundColor: isLiked
              ? "rgba(239,68,68,0.15)"
              : "rgba(109,40,217,0.1)",
          }}
          data-ocid="character_detail.toggle"
        >
          <Heart
            size={18}
            className={`transition-all duration-300 ${likeAnimation ? "scale-150" : "scale-100"}`}
            style={{
              color: isLiked ? "#ef4444" : "#a78bfa",
              fill: isLiked ? "#ef4444" : "transparent",
            }}
          />
        </button>
      </div>

      <div className="px-4 pt-6 space-y-4">
        {/* Character card */}
        <div className="flex gap-4">
          <div
            className="flex-shrink-0 rounded-2xl overflow-hidden"
            style={{
              width: "120px",
              height: "160px",
              border: "2px solid rgba(109,40,217,0.4)",
            }}
          >
            <img
              src={
                character.imageUrl ||
                "/assets/generated/anime-placeholder.dim_300x400.png"
              }
              alt={character.nameAr}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "/assets/generated/anime-placeholder.dim_300x400.png";
              }}
            />
          </div>

          <div className="flex-1 flex flex-col gap-2">
            <h2 className="text-white font-bold text-xl text-right" dir="rtl">
              {character.nameAr}
            </h2>
            {character.nameEn && (
              <p className="text-white/50 text-sm text-right">
                {character.nameEn}
              </p>
            )}
            <span
              className="self-end px-3 py-1 rounded-full text-xs font-medium"
              style={{
                backgroundColor: "rgba(109,40,217,0.25)",
                color: "#c4b5fd",
                border: "1px solid rgba(109,40,217,0.4)",
              }}
            >
              {character.role === "Main" ? "رئيسي" : "ثانوي"}
            </span>
          </div>
        </div>

        {/* Like button */}
        <button
          type="button"
          onClick={handleLike}
          className="w-full py-3 rounded-xl flex items-center justify-center gap-2 font-medium text-sm transition-all duration-300"
          style={{
            background: isLiked
              ? "linear-gradient(135deg, rgba(239,68,68,0.2), rgba(239,68,68,0.3))"
              : "linear-gradient(135deg, rgba(76,29,149,0.4), rgba(109,40,217,0.4))",
            border: isLiked
              ? "1px solid rgba(239,68,68,0.4)"
              : "1px solid rgba(109,40,217,0.3)",
            color: isLiked ? "#fca5a5" : "#c4b5fd",
          }}
          data-ocid="character_detail.primary_button"
        >
          <Heart
            size={16}
            className={`transition-all duration-300 ${likeAnimation ? "scale-125" : "scale-100"}`}
            style={{
              fill: isLiked ? "#ef4444" : "transparent",
              color: isLiked ? "#ef4444" : "#c4b5fd",
            }}
          />
          {isLiked ? "أزلت الإعجاب" : "أعجبني"}
        </button>

        {/* Description */}
        {character.description && (
          <div
            className="p-4 rounded-2xl"
            style={{
              backgroundColor: "rgba(26,10,46,0.8)",
              border: "1px solid rgba(109,40,217,0.15)",
            }}
          >
            <h3 className="text-white font-semibold text-sm mb-2" dir="rtl">
              عن الشخصية
            </h3>
            <p
              className="text-white/70 text-sm leading-relaxed text-right"
              dir="rtl"
            >
              {character.description}
            </p>
          </div>
        )}

        {/* Anime appearances */}
        {character.animeAppearances.length > 0 && (
          <div
            className="p-4 rounded-2xl"
            style={{
              backgroundColor: "rgba(26,10,46,0.8)",
              border: "1px solid rgba(109,40,217,0.15)",
            }}
          >
            <h3 className="text-white font-semibold text-sm mb-3" dir="rtl">
              ظهر في
            </h3>
            <div className="flex flex-wrap gap-2" dir="rtl">
              {character.animeAppearances.map((animeId, index) => (
                <button
                  // biome-ignore lint/suspicious/noArrayIndexKey: anime appearances use index as key
                  key={`${animeId}-${index}`}
                  type="button"
                  onClick={() => onNavigateToAnime?.(animeId)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 hover:scale-105"
                  style={{
                    backgroundColor: "rgba(109,40,217,0.2)",
                    color: "#c4b5fd",
                    border: "1px solid rgba(109,40,217,0.3)",
                  }}
                  data-ocid={`character_detail.item.${index + 1}`}
                >
                  {animeId}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CharacterDetailPage({
  characterId,
  onBack,
  onNavigateToAnime,
}: CharacterDetailPageProps) {
  if (isAniListId(characterId)) {
    const numericId = extractNumericId(characterId);
    if (numericId !== null) {
      return (
        <AniListCharacterDetail
          aniListId={numericId}
          onBack={onBack}
          onNavigateToAnime={onNavigateToAnime}
        />
      );
    }
  }

  return (
    <MotokoCharacterDetail
      characterId={characterId}
      onBack={onBack}
      onNavigateToAnime={onNavigateToAnime}
    />
  );
}

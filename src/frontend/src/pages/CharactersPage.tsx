import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  type AniListCharacter,
  useAniListCharacters,
} from "../hooks/useAniListCharacters";

interface CharactersPageProps {
  onBack: () => void;
  onNavigateToCharacterDetail?: (characterId: string) => void;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setDebounced(value), delay);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [value, delay]);

  return debounced;
}

function CharacterCardItem({
  character,
  index,
  onClick,
}: {
  character: AniListCharacter;
  index: number;
  onClick: () => void;
}) {
  const animationDelay = `${Math.min(index % 30, 29) * 40}ms`;

  return (
    <button
      type="button"
      className="animate-character-card w-full text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
      style={{ animationDelay }}
      onClick={onClick}
      data-ocid={`characters.item.${(index % 50) + 1}`}
    >
      <div
        className="
          group relative flex flex-col items-center gap-2 p-3 rounded-2xl
          transition-all duration-300 cursor-pointer
          hover:scale-[1.08]
          hover:shadow-[0_0_20px_rgba(109,40,217,0.5),0_4px_24px_rgba(0,0,0,0.6)]
          active:scale-95
        "
        style={{
          backgroundColor: "#1a0a2e",
          border: "1px solid rgba(109,40,217,0.15)",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.borderColor =
            "rgba(109,40,217,0.6)";
          (e.currentTarget as HTMLDivElement).style.backgroundColor = "#1f0d36";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.borderColor =
            "rgba(109,40,217,0.15)";
          (e.currentTarget as HTMLDivElement).style.backgroundColor = "#1a0a2e";
        }}
      >
        {/* Circular image */}
        <div
          className="relative rounded-full overflow-hidden flex-shrink-0 transition-all duration-300 group-hover:shadow-[0_0_16px_rgba(109,40,217,0.6)]"
          style={{
            width: "100%",
            aspectRatio: "1 / 1",
            border: "2px solid rgba(109,40,217,0.3)",
          }}
        >
          <img
            src={
              character.imageUrl ||
              "/assets/generated/anime-placeholder.dim_300x400.png"
            }
            alt={character.nameAr}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "/assets/generated/anime-placeholder.dim_300x400.png";
            }}
          />
          {/* Subtle gradient overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-purple-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* Character name - Arabic */}
        <p
          className="text-white font-bold text-xs text-center leading-tight line-clamp-1 w-full px-1"
          dir="rtl"
        >
          {character.nameAr}
        </p>

        {/* Japanese name */}
        {character.nameEn && (
          <p
            className="text-white/40 text-[10px] text-center leading-tight line-clamp-1 w-full px-1 -mt-1"
            dir="ltr"
          >
            {character.nameEn}
          </p>
        )}

        {/* Anime name */}
        {character.animeAppearances[0] && (
          <p
            className="text-[10px] text-center leading-tight line-clamp-1 w-full px-1 -mt-0.5"
            style={{ color: "#a78bfa" }}
            dir="ltr"
          >
            {character.animeAppearances[0]}
          </p>
        )}

        {/* Likes */}
        <div className="flex items-center gap-1 mt-0.5">
          <span className="text-red-400 text-[10px]">♥</span>
          <span className="text-white/50 text-[10px]">
            {character.likesFormatted}
          </span>
        </div>
      </div>
    </button>
  );
}

function SkeletonCard() {
  return (
    <div
      className="flex flex-col items-center gap-2 p-3 rounded-2xl"
      style={{ backgroundColor: "#1a0a2e" }}
    >
      <div
        className="w-full aspect-square rounded-full animate-pulse"
        style={{ backgroundColor: "#2a1050" }}
      />
      <div
        className="h-3 w-3/4 rounded animate-pulse"
        style={{ backgroundColor: "#2a1050" }}
      />
      <div
        className="h-2 w-1/2 rounded animate-pulse"
        style={{ backgroundColor: "#1f0d3a" }}
      />
    </div>
  );
}

export default function CharactersPage({
  onBack,
  onNavigateToCharacterDetail,
}: CharactersPageProps) {
  const {
    characters,
    isLoading,
    isLoadingMore,
    hasNextPage,
    totalLoaded,
    error,
    loadMore,
  } = useAniListCharacters();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<
    "all" | "main" | "supporting"
  >("all");
  const [sortAscending, setSortAscending] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const debouncedQuery = useDebounce(searchQuery, 300);
  const isDebouncing = searchQuery !== debouncedQuery;

  const filteredCharacters = useMemo(() => {
    let result = [...characters];

    // Sort
    result.sort((a, b) =>
      sortAscending ? a.likesCount - b.likesCount : b.likesCount - a.likesCount,
    );

    // Role filter
    if (selectedRole !== "all") {
      result = result.filter((c) => c.role.toLowerCase() === selectedRole);
    }

    // Search
    if (debouncedQuery.trim()) {
      const q = debouncedQuery.trim().toLowerCase();
      result = result.filter(
        (c) =>
          c.nameAr.toLowerCase().includes(q) ||
          c.nameEn.toLowerCase().includes(q) ||
          c.animeAppearances.some((a) => a.toLowerCase().includes(q)),
      );
    }

    return result;
  }, [characters, sortAscending, selectedRole, debouncedQuery]);

  const handleCardClick = (characterId: string) => {
    onNavigateToCharacterDetail?.(characterId);
  };

  return (
    <div
      className="min-h-screen pb-28"
      style={{
        background: "linear-gradient(180deg, #0a0015 0%, #0d0020 100%)",
      }}
      dir="rtl"
    >
      {/* Sticky Header */}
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
          data-ocid="characters.secondary_button"
        >
          <ArrowRight size={20} className="text-white/80" />
        </button>

        <div className="flex-1 flex items-center gap-2" dir="rtl">
          <Users size={16} className="text-purple-400 flex-shrink-0" />
          <h1 className="text-white font-bold text-base">الشخصيات الشعبية</h1>
          {totalLoaded > 0 && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: "rgba(109,40,217,0.2)",
                color: "#a78bfa",
              }}
            >
              {totalLoaded.toLocaleString("ar")}
            </span>
          )}
        </div>

        {(isLoading || isDebouncing) && (
          <Loader2
            size={16}
            className="text-purple-400 animate-spin flex-shrink-0"
            data-ocid="characters.loading_state"
          />
        )}
      </div>

      <div className="pt-4 px-3 space-y-3">
        {/* Search bar */}
        <div className="relative">
          <Search
            size={16}
            className="absolute top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
            style={{ right: "12px" }}
          />
          <input
            ref={searchRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن شخصية..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none transition-all duration-200"
            style={{
              backgroundColor: "#1a0a2e",
              border: "1px solid rgba(109,40,217,0.2)",
            }}
            onFocus={(e) => {
              (e.target as HTMLInputElement).style.borderColor =
                "rgba(109,40,217,0.6)";
              (e.target as HTMLInputElement).style.boxShadow =
                "0 0 0 2px rgba(109,40,217,0.15)";
            }}
            onBlur={(e) => {
              (e.target as HTMLInputElement).style.borderColor =
                "rgba(109,40,217,0.2)";
              (e.target as HTMLInputElement).style.boxShadow = "none";
            }}
            dir="rtl"
            data-ocid="characters.search_input"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute top-1/2 -translate-y-1/2 left-3 text-white/40 hover:text-white/70 transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Role filter + Sort row */}
        <div className="flex items-center gap-2" dir="ltr">
          {/* Role filter chips */}
          <div className="flex items-center gap-1.5 flex-1 flex-wrap" dir="rtl">
            {(
              [
                { key: "all", label: "الكل" },
                { key: "main", label: "رئيسي" },
                { key: "supporting", label: "ثانوي" },
              ] as const
            ).map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedRole(key)}
                className="px-3 py-1 rounded-full text-xs font-medium transition-all duration-200"
                style={{
                  backgroundColor:
                    selectedRole === key
                      ? "rgba(109,40,217,0.6)"
                      : "rgba(109,40,217,0.1)",
                  color: selectedRole === key ? "#fff" : "#a78bfa",
                  border: `1px solid ${selectedRole === key ? "rgba(109,40,217,0.8)" : "rgba(109,40,217,0.2)"}`,
                }}
                data-ocid="characters.tab"
              >
                {label}
              </button>
            ))}
          </div>

          {/* Sort toggle */}
          <button
            type="button"
            onClick={() => setSortAscending((v) => !v)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-white/60 hover:text-white/90 transition-colors flex-shrink-0"
            style={{
              backgroundColor: "rgba(109,40,217,0.1)",
              border: "1px solid rgba(109,40,217,0.15)",
            }}
            aria-label="تبديل الترتيب"
            data-ocid="characters.toggle"
          >
            <SlidersHorizontal size={13} />
            {sortAscending ? (
              <ChevronDown size={13} />
            ) : (
              <ChevronUp size={13} />
            )}
          </button>
        </div>

        {/* Results count when searching */}
        {debouncedQuery.trim() && (
          <div className="text-white/40 text-xs text-right px-1">
            {filteredCharacters.length} نتيجة للبحث عن "{debouncedQuery}"
          </div>
        )}

        {/* Error state */}
        {error && (
          <div
            className="p-3 rounded-xl text-center text-sm"
            style={{
              backgroundColor: "rgba(220,38,38,0.1)",
              border: "1px solid rgba(220,38,38,0.3)",
              color: "#fca5a5",
            }}
            data-ocid="characters.error_state"
          >
            {error}
          </div>
        )}

        {/* Characters grid */}
        {isLoading && characters.length === 0 ? (
          <div
            className="grid grid-cols-3 gap-3 pb-4"
            data-ocid="characters.loading_state"
          >
            {Array.from({ length: 9 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredCharacters.length === 0 && !isLoading ? (
          <div
            className="text-center py-20 space-y-3"
            data-ocid="characters.empty_state"
          >
            <div className="text-5xl">🔍</div>
            <p className="text-white/40 text-sm">لا توجد نتائج</p>
            {debouncedQuery.trim() && (
              <p className="text-white/25 text-xs">جرب كلمات بحث مختلفة</p>
            )}
          </div>
        ) : (
          <>
            <div
              className="grid grid-cols-3 gap-3 pb-2"
              data-ocid="characters.list"
            >
              {filteredCharacters.map((character, index) => (
                <CharacterCardItem
                  key={character.id}
                  character={character}
                  index={index}
                  onClick={() => handleCardClick(character.id)}
                />
              ))}
            </div>

            {/* Load More button */}
            {hasNextPage &&
              !debouncedQuery.trim() &&
              selectedRole === "all" && (
                <div className="flex justify-center py-4">
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={isLoadingMore}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-50"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(76,29,149,0.6), rgba(109,40,217,0.6))",
                      border: "1px solid rgba(109,40,217,0.4)",
                      color: "#e9d5ff",
                    }}
                    data-ocid="characters.primary_button"
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        جاري التحميل...
                      </>
                    ) : (
                      <>
                        <ChevronDown size={14} />
                        تحميل المزيد ({totalLoaded.toLocaleString("ar")} محملة)
                      </>
                    )}
                  </button>
                </div>
              )}

            {isLoadingMore && (
              <div className="grid grid-cols-3 gap-3 pb-4">
                {Array.from({ length: 9 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
                  <SkeletonCard key={i} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

import { Loader2, Search, Tv, User, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  useJikanAnimeSearch,
  useJikanCharacterSearch,
} from "../hooks/useJikanSearch";
import { useSearchDebounce } from "../hooks/useSearchDebounce";

interface AutoSuggestSearchBarProps {
  onSelectAnime: (animeId: number) => void;
  onSelectCharacter: (characterId: number) => void;
  placeholder?: string;
}

export default function AutoSuggestSearchBar({
  onSelectAnime,
  onSelectCharacter,
  placeholder = "ابحث عن أنمي أو شخصية...",
}: AutoSuggestSearchBarProps) {
  const [inputValue, setInputValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const debouncedQuery = useSearchDebounce(inputValue, 300);

  const { data: animeResults = [], isLoading: animeLoading } =
    useJikanAnimeSearch(debouncedQuery);

  const { data: characterResults = [], isLoading: charLoading } =
    useJikanCharacterSearch(debouncedQuery);

  const isLoading = animeLoading || charLoading;
  const hasResults = animeResults.length > 0 || characterResults.length > 0;
  const showDropdown = isOpen && debouncedQuery.trim().length >= 2;

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputValue(e.target.value);
      setIsOpen(true);
    },
    [],
  );

  const handleClear = useCallback(() => {
    setInputValue("");
    setIsOpen(false);
    inputRef.current?.focus();
  }, []);

  const handleSelectAnime = useCallback(
    (animeId: number) => {
      setIsOpen(false);
      setInputValue("");
      onSelectAnime(animeId);
    },
    [onSelectAnime],
  );

  const handleSelectCharacter = useCallback(
    (characterId: number) => {
      setIsOpen(false);
      setInputValue("");
      onSelectCharacter(characterId);
    },
    [onSelectCharacter],
  );

  return (
    <div ref={containerRef} className="relative w-full" dir="rtl">
      {/* Input */}
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => inputValue.trim().length >= 2 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full bg-card border border-border/50 rounded-xl pr-10 pl-10 py-3 text-sm font-cairo text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
          dir="rtl"
          autoComplete="off"
        />
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {isLoading && debouncedQuery.trim().length >= 2 && (
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
          )}
          {inputValue && !isLoading && (
            <button
              type="button"
              onClick={handleClear}
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="مسح البحث"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute top-full mt-2 right-0 left-0 z-50 bg-card border border-border/60 rounded-xl shadow-2xl overflow-hidden max-h-80 overflow-y-auto">
          {isLoading && !hasResults ? (
            <div className="flex items-center justify-center gap-2 py-6 text-muted-foreground font-cairo text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>جاري البحث...</span>
            </div>
          ) : !hasResults ? (
            <div className="py-6 text-center text-muted-foreground font-cairo text-sm">
              لم يتم العثور على نتائج
            </div>
          ) : (
            <div>
              {/* Anime Results */}
              {animeResults.length > 0 && (
                <div>
                  <div className="px-3 py-2 text-xs font-semibold text-muted-foreground font-cairo border-b border-border/30 flex items-center gap-1.5">
                    <Tv className="h-3.5 w-3.5" />
                    <span>أنميات</span>
                  </div>
                  {animeResults.map((anime) => (
                    <button
                      type="button"
                      key={anime.mal_id}
                      onClick={() => handleSelectAnime(anime.mal_id)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-muted/50 transition-colors text-right"
                    >
                      <div className="w-10 h-14 rounded-md overflow-hidden flex-shrink-0 bg-muted">
                        <img
                          src={
                            anime.images.jpg.small_image_url ||
                            anime.images.jpg.image_url
                          }
                          alt={anime.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "/assets/generated/anime-placeholder.dim_300x400.png";
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0 text-right">
                        <p className="text-sm font-medium text-foreground font-cairo truncate">
                          {anime.title}
                        </p>
                        {anime.title_english &&
                          anime.title_english !== anime.title && (
                            <p className="text-xs text-muted-foreground truncate mt-0.5">
                              {anime.title_english}
                            </p>
                          )}
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded font-cairo">
                            أنمي
                          </span>
                          {anime.type && (
                            <span className="text-xs text-muted-foreground">
                              {anime.type}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Character Results */}
              {characterResults.length > 0 && (
                <div>
                  <div className="px-3 py-2 text-xs font-semibold text-muted-foreground font-cairo border-b border-border/30 flex items-center gap-1.5 border-t border-t-border/20">
                    <User className="h-3.5 w-3.5" />
                    <span>شخصيات</span>
                  </div>
                  {characterResults.map((character) => (
                    <button
                      type="button"
                      key={character.mal_id}
                      onClick={() => handleSelectCharacter(character.mal_id)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-muted/50 transition-colors text-right"
                    >
                      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-muted">
                        <img
                          src={character.images.jpg.image_url}
                          alt={character.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "/assets/generated/default-avatar.dim_256x256.png";
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0 text-right">
                        <p className="text-sm font-medium text-foreground font-cairo truncate">
                          {character.name}
                        </p>
                        {character.name_kanji && (
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {character.name_kanji}
                          </p>
                        )}
                        <span className="text-xs bg-accent/20 text-accent-foreground px-1.5 py-0.5 rounded font-cairo mt-1 inline-block">
                          شخصية
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

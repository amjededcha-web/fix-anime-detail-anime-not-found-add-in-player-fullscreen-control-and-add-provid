import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AnimeCharacter } from "../types/backendTypes";
import { getCharacterSuggestions } from "../utils/characterSearch";

interface CharacterSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  characters: AnimeCharacter[];
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  darkMode?: boolean;
}

export default function CharacterSearchBar({
  value,
  onChange,
  characters,
  placeholder = "ابحث عن شخصية...",
  className = "",
  inputClassName = "",
  darkMode = false,
}: CharacterSearchBarProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const suggestions =
    value.trim().length >= 2
      ? getCharacterSuggestions(characters, value, 6)
      : [];

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (character: AnimeCharacter) => {
    onChange(character.nameAr);
    setShowSuggestions(false);
  };

  const handleClear = () => {
    onChange("");
    setShowSuggestions(false);
  };

  if (darkMode) {
    // Dark pill style (for CharactersPage)
    return (
      <div ref={containerRef} className={`relative ${className}`}>
        <div
          className="flex items-center gap-2 rounded-full px-4 py-3"
          style={{ backgroundColor: "#2a0d0d" }}
          dir="ltr"
        >
          {/* Clear button */}
          <button
            type="button"
            onClick={handleClear}
            className={`flex-shrink-0 w-7 h-7 rounded-full bg-white flex items-center justify-center transition-opacity duration-150 ${
              value ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            aria-label="مسح البحث"
          >
            <X size={14} className="text-black" strokeWidth={3} />
          </button>

          <input
            type="text"
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder={placeholder}
            className={`flex-1 bg-transparent text-white placeholder-white/40 text-sm outline-none text-right ${inputClassName}`}
            dir="rtl"
          />

          <Search size={20} className="flex-shrink-0 text-white/60" />
        </div>

        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            className="absolute top-full left-0 right-0 mt-1 rounded-xl overflow-hidden z-50 shadow-xl"
            style={{ backgroundColor: "#1a0505", border: "1px solid #3a1010" }}
          >
            {suggestions.map((char) => (
              <button
                type="button"
                key={char.id}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(char);
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-right"
                dir="rtl"
              >
                <img
                  src={char.imageUrl}
                  alt={char.nameAr}
                  className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "/assets/generated/default-avatar.dim_256x256.png";
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">
                    {char.nameAr}
                  </p>
                  <p className="text-white/40 text-xs truncate">
                    {char.nameEn}
                  </p>
                </div>
                <span
                  className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor:
                      char.role.toLowerCase() === "main"
                        ? "#7c1d1d"
                        : "#1d3a7c",
                    color: "white",
                  }}
                >
                  {char.role.toLowerCase() === "main" ? "رئيسي" : "داعم"}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Light/portal style (for AllCharactersPage)
  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          className={`w-full pr-10 pl-10 py-2.5 text-right rounded-md bg-card/50 backdrop-blur border border-portal-green/20 focus:border-portal-green/50 focus:outline-none transition-colors text-sm text-foreground placeholder:text-muted-foreground ${inputClassName}`}
          dir="rtl"
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="مسح البحث"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 rounded-xl overflow-hidden z-50 shadow-xl bg-card border border-portal-green/20">
          {suggestions.map((char) => (
            <button
              type="button"
              key={char.id}
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(char);
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-portal-green/10 transition-colors text-right"
              dir="rtl"
            >
              <img
                src={char.imageUrl}
                alt={char.nameAr}
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "/assets/generated/default-avatar.dim_256x256.png";
                }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-foreground text-sm font-medium truncate">
                  {char.nameAr}
                </p>
                <p className="text-muted-foreground text-xs truncate">
                  {char.nameEn}
                </p>
              </div>
              <span
                className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                  char.role.toLowerCase() === "main"
                    ? "bg-portal-green/20 text-portal-green"
                    : "bg-blue-500/20 text-blue-400"
                }`}
              >
                {char.role.toLowerCase() === "main" ? "رئيسي" : "داعم"}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

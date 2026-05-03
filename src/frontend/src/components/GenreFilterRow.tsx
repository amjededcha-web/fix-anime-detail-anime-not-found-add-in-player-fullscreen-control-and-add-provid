import { Flame } from "lucide-react";

export interface GenreChip {
  id: number;
  labelAr: string;
  labelEn: string;
}

// Fixed genre chips with Jikan API genre IDs
export const QUICK_GENRES: GenreChip[] = [
  { id: 1, labelAr: "أكشن", labelEn: "Action" },
  { id: 4, labelAr: "كوميدي", labelEn: "Comedy" },
  { id: 8, labelAr: "دراما", labelEn: "Drama" },
  { id: 24, labelAr: "خيال علمي", labelEn: "Sci-Fi" },
];

interface GenreFilterRowProps {
  selectedGenreId: number | null;
  onGenreSelect: (genreId: number | null) => void;
}

export default function GenreFilterRow({
  selectedGenreId,
  onGenreSelect,
}: GenreFilterRowProps) {
  const handleClick = (genreId: number) => {
    if (selectedGenreId === genreId) {
      onGenreSelect(null);
    } else {
      onGenreSelect(genreId);
    }
  };

  return (
    <div className="flex items-center gap-2.5 flex-wrap" dir="rtl">
      <div className="flex items-center gap-1 text-purple-400/70 ml-1">
        <Flame className="h-4 w-4" />
        <span className="text-xs font-cairo font-semibold">تصنيف:</span>
      </div>
      {QUICK_GENRES.map((genre) => {
        const isActive = selectedGenreId === genre.id;
        return (
          <button
            type="button"
            key={genre.id}
            onClick={() => handleClick(genre.id)}
            className="px-4 py-1.5 rounded-full text-sm font-cairo font-semibold transition-all duration-300 active:scale-95"
            style={
              isActive
                ? {
                    background:
                      "linear-gradient(135deg, oklch(0.35 0.2 293), oklch(0.55 0.28 298))",
                    color: "white",
                    border: "1px solid transparent",
                    boxShadow:
                      "0 0 10px oklch(0.55 0.28 298 / 0.5), 0 0 20px oklch(0.55 0.28 298 / 0.25)",
                  }
                : {
                    background: "oklch(0.12 0.04 290 / 0.6)",
                    color: "oklch(0.75 0.18 298)",
                    border: "1px solid oklch(0.35 0.16 292 / 0.45)",
                  }
            }
          >
            {genre.labelAr}
          </button>
        );
      })}
    </div>
  );
}

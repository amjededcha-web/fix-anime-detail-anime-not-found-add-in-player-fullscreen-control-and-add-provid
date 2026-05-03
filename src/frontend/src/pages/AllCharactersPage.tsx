import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import CharacterCard from "../components/CharacterCard";
import CharacterRoleFilter from "../components/CharacterRoleFilter";
import CharacterSearchBar from "../components/CharacterSearchBar";
import MobileTopBar from "../components/MobileTopBar";
import {
  useGetAllCharacters,
  useSearchCharacters,
} from "../hooks/useCharacters";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { searchCharactersLocally } from "../utils/characterSearch";

interface AllCharactersPageProps {
  onBack: () => void;
  onNavigateToCharacterDetail: (characterId: string) => void;
}

type SortOption = "name-asc" | "name-desc" | "role" | "anime-count";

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

export default function AllCharactersPage({
  onBack,
  onNavigateToCharacterDetail,
}: AllCharactersPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("name-asc");
  const { identity } = useInternetIdentity();

  const debouncedQuery = useDebounce(searchQuery, 300);

  const { data: allCharacters = [], isLoading: allLoading } =
    useGetAllCharacters();
  const { data: searchResult, isLoading: searchLoading } =
    useSearchCharacters(debouncedQuery);

  const isSearching = debouncedQuery.trim().length > 0;
  const isDebouncing = searchQuery !== debouncedQuery;

  // Determine base characters: use backend search results when searching, else all characters
  const backendCharacters = isSearching
    ? (searchResult?.foundCharacters ?? [])
    : allCharacters;

  // Apply client-side fuzzy search on top of backend results for better partial matching
  const fuzzyFiltered = useMemo(() => {
    if (!isSearching) return backendCharacters;
    // If backend returned results, apply local fuzzy ranking on them
    // If backend returned empty but we have all characters, fall back to local search
    if (backendCharacters.length > 0) {
      return searchCharactersLocally(backendCharacters, debouncedQuery);
    }
    // Fallback: search locally over all characters
    return searchCharactersLocally(allCharacters, debouncedQuery);
  }, [backendCharacters, allCharacters, debouncedQuery, isSearching]);

  // Apply role filter
  const roleFiltered = useMemo(() => {
    if (selectedRole === "all") return fuzzyFiltered;
    return fuzzyFiltered.filter((c) => c.role.toLowerCase() === selectedRole);
  }, [fuzzyFiltered, selectedRole]);

  // Apply sorting
  const sortedCharacters = useMemo(() => {
    const chars = [...roleFiltered];
    switch (sortBy) {
      case "name-asc":
        return chars.sort((a, b) => a.nameAr.localeCompare(b.nameAr, "ar"));
      case "name-desc":
        return chars.sort((a, b) => b.nameAr.localeCompare(a.nameAr, "ar"));
      case "role":
        return chars.sort((a, b) => {
          const roleOrder = { main: 0, supporting: 1 };
          const aRole =
            roleOrder[a.role.toLowerCase() as keyof typeof roleOrder] ?? 2;
          const bRole =
            roleOrder[b.role.toLowerCase() as keyof typeof roleOrder] ?? 2;
          return aRole - bRole;
        });
      case "anime-count":
        return chars.sort(
          (a, b) => b.animeAppearances.length - a.animeAppearances.length,
        );
      default:
        return chars;
    }
  }, [roleFiltered, sortBy]);

  const isLoading = (isSearching ? searchLoading : allLoading) || isDebouncing;

  return (
    <div className="min-h-screen bg-gradient-to-b from-portal-dark via-background to-portal-dark">
      <MobileTopBar title="الشخصيات" showBack onBack={onBack} />

      <div className="container max-w-7xl mx-auto px-4 py-8 pt-20">
        {!identity && (
          <Alert className="mb-6 border-portal-green/30 bg-portal-green/5">
            <AlertDescription className="text-right text-portal-green">
              سجل الدخول لإضافة الشخصيات إلى المفضلة
            </AlertDescription>
          </Alert>
        )}

        <div className="mb-6 space-y-3">
          {/* Search bar with auto-suggestions */}
          <CharacterSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            characters={allCharacters}
            placeholder="ابحث عن شخصية..."
          />

          {/* Role filter chips */}
          <CharacterRoleFilter
            selectedRole={selectedRole}
            onRoleChange={setSelectedRole}
          />

          {/* Sort control */}
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="h-5 w-5 text-muted-foreground flex-shrink-0" />
            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value as SortOption)}
            >
              <SelectTrigger className="w-full bg-card/50 backdrop-blur border-portal-green/20">
                <SelectValue placeholder="ترتيب حسب" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name-asc">الاسم (أ - ي)</SelectItem>
                <SelectItem value="name-desc">الاسم (ي - أ)</SelectItem>
                <SelectItem value="role">الدور (رئيسي أولاً)</SelectItem>
                <SelectItem value="anime-count">عدد الأنميات</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Loading state */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
                key={i}
                className="space-y-3 animate-pulse"
              >
                <Skeleton className="aspect-[3/4] w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : sortedCharacters.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto rounded-full bg-portal-green/10 flex items-center justify-center mb-4">
              {isDebouncing ? (
                <Loader2 className="h-12 w-12 text-portal-green animate-spin" />
              ) : (
                <span className="text-4xl">🔍</span>
              )}
            </div>
            <p className="text-muted-foreground text-lg">
              {isSearching ? "لا توجد نتائج للبحث" : "لا توجد شخصيات"}
            </p>
            {isSearching && (
              <p className="text-muted-foreground/60 text-sm mt-2">
                جرب كلمات بحث مختلفة أو تحقق من الإملاء
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <div className="text-sm text-muted-foreground text-right">
                عرض {sortedCharacters.length} شخصية
                {isSearching && (
                  <span className="mr-2 text-portal-green">
                    • نتائج البحث عن "{debouncedQuery}"
                  </span>
                )}
              </div>
              {isDebouncing && (
                <Loader2 className="h-4 w-4 text-portal-green animate-spin" />
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {sortedCharacters.map((character, index) => (
                <div
                  key={character.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <CharacterCard
                    character={character}
                    onClick={() => onNavigateToCharacterDetail(character.id)}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

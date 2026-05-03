import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Heart, Loader2, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import CharacterCard from "../components/CharacterCard";
import MobileTopBar from "../components/MobileTopBar";
import { useGetFavoriteCharacters } from "../hooks/useFavoriteCharacters";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface FavoriteCharactersPageProps {
  onBack: () => void;
  onNavigateToCharacterDetail: (characterId: string) => void;
}

type SortOption = "name-asc" | "name-desc" | "role";

export default function FavoriteCharactersPage({
  onBack,
  onNavigateToCharacterDetail,
}: FavoriteCharactersPageProps) {
  const { identity } = useInternetIdentity();
  const { data: favoriteCharacters = [], isLoading } =
    useGetFavoriteCharacters();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("name-asc");

  const filteredAndSortedCharacters = useMemo(() => {
    let chars = [...favoriteCharacters];

    // Filter by search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      chars = chars.filter(
        (char) =>
          char.nameAr.toLowerCase().includes(query) ||
          char.nameEn.toLowerCase().includes(query),
      );
    }

    // Sort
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
      default:
        return chars;
    }
  }, [favoriteCharacters, searchQuery, sortBy]);

  if (!identity) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-portal-dark via-background to-portal-dark">
        <MobileTopBar title="الشخصيات المفضلة" showBack onBack={onBack} />
        <div className="container max-w-4xl mx-auto px-4 py-8 pt-20">
          <Alert className="border-portal-green/30 bg-portal-green/5">
            <AlertDescription className="text-right text-portal-green">
              يجب تسجيل الدخول لعرض الشخصيات المفضلة
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-portal-dark via-background to-portal-dark">
      <MobileTopBar title="الشخصيات المفضلة" showBack onBack={onBack} />

      <div className="container max-w-7xl mx-auto px-4 py-8 pt-20">
        {isLoading ? (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-portal-green" />
          </div>
        ) : favoriteCharacters.length === 0 ? (
          <div className="text-center py-16 space-y-6">
            <img
              src="/assets/generated/favorite-characters-empty.dim_500x400.png"
              alt="لا توجد شخصيات مفضلة"
              className="mx-auto h-64 w-auto opacity-50"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <div className="space-y-2">
              <div className="w-24 h-24 mx-auto rounded-full bg-portal-green/10 flex items-center justify-center">
                <Heart className="h-12 w-12 text-portal-green" />
              </div>
              <p className="text-muted-foreground text-lg">
                لم تقم بإضافة أي شخصيات إلى المفضلة بعد
              </p>
              <p className="text-sm text-muted-foreground">
                ابدأ بتصفح الشخصيات وأضف المفضلة لديك
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6 space-y-4">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="ابحث في المفضلة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 text-right bg-card/50 backdrop-blur border-portal-green/20 focus:border-portal-green/50 transition-colors"
                  dir="rtl"
                />
              </div>

              <div className="flex items-center gap-3">
                <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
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
                  </SelectContent>
                </Select>
              </div>
            </div>

            {filteredAndSortedCharacters.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto rounded-full bg-portal-green/10 flex items-center justify-center mb-4">
                  <Search className="h-12 w-12 text-portal-green" />
                </div>
                <p className="text-muted-foreground text-lg">
                  لا توجد نتائج للبحث
                </p>
              </div>
            ) : (
              <>
                <div className="mb-4 text-sm text-muted-foreground text-right">
                  عرض {filteredAndSortedCharacters.length} من{" "}
                  {favoriteCharacters.length} شخصية
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {filteredAndSortedCharacters.map((character, index) => (
                    <div
                      key={character.id}
                      className="animate-fade-in"
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <CharacterCard
                        character={character}
                        onClick={() =>
                          onNavigateToCharacterDetail(character.id)
                        }
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Loader2, Users } from "lucide-react";
import { useGetAllCharacters } from "../hooks/useCharacters";

interface PopularCharactersSectionProps {
  onNavigateToCharacterDetail: (characterId: string) => void;
}

export default function PopularCharactersSection({
  onNavigateToCharacterDetail,
}: PopularCharactersSectionProps) {
  const { data: allCharacters = [], isLoading } = useGetAllCharacters();

  // Get top 10 characters by anime appearances
  const popularCharacters = [...allCharacters]
    .sort((a, b) => b.animeAppearances.length - a.animeAppearances.length)
    .slice(0, 10);

  if (isLoading) {
    return (
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-1 h-8 bg-gradient-to-b from-portal-green to-portal-blue rounded-full" />
          <Users className="h-6 w-6 text-portal-green" />
          <h2 className="text-3xl font-bold text-white">شخصيات مشهورة</h2>
        </div>
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-portal-green" />
        </div>
      </section>
    );
  }

  if (popularCharacters.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-1 h-8 bg-gradient-to-b from-portal-green to-portal-blue rounded-full" />
        <Users className="h-6 w-6 text-portal-green" />
        <h2 className="text-3xl font-bold text-white">شخصيات مشهورة</h2>
      </div>
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-4 pb-4">
          {popularCharacters.map((character, index) => (
            <Card
              key={character.id}
              className="w-[200px] flex-shrink-0 overflow-hidden cursor-pointer hover:shadow-2xl hover:shadow-portal-green/20 transition-all duration-300 hover:scale-105 border-portal-green/20 bg-card/50 backdrop-blur animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => onNavigateToCharacterDetail(character.id)}
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-b from-portal-dark to-black">
                <img
                  src={
                    character.imageUrl ||
                    "/assets/generated/anime-placeholder.dim_300x400.png"
                  }
                  alt={character.nameAr}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    e.currentTarget.src =
                      "/assets/generated/anime-placeholder.dim_300x400.png";
                  }}
                />
                <div className="absolute top-2 left-2">
                  <Badge className="bg-portal-green/90 backdrop-blur text-white border-portal-green/50">
                    {character.animeAppearances.length} أنمي
                  </Badge>
                </div>
              </div>
              <CardContent className="p-3 bg-gradient-to-b from-card/80 to-card">
                <h3 className="font-bold text-sm line-clamp-1 text-right">
                  {character.nameAr}
                </h3>
                <p className="text-xs text-muted-foreground text-right line-clamp-1">
                  {character.nameEn}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </section>
  );
}

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { useMemo } from "react";
import { useGetAllCharacters } from "../hooks/useCharacters";

interface RandomCharacterSectionProps {
  onNavigateToCharacterDetail: (characterId: string) => void;
}

export default function RandomCharacterSection({
  onNavigateToCharacterDetail,
}: RandomCharacterSectionProps) {
  const { data: allCharacters = [], isLoading } = useGetAllCharacters();

  // Get random character based on current day (changes daily)
  const randomCharacter = useMemo(() => {
    if (allCharacters.length === 0) return null;
    const today = new Date().toDateString();
    const seed = today
      .split("")
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = seed % allCharacters.length;
    return allCharacters[index];
  }, [allCharacters]);

  if (isLoading) {
    return (
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-1 h-8 bg-gradient-to-b from-portal-blue to-portal-green rounded-full" />
          <Sparkles className="h-6 w-6 text-portal-blue" />
          <h2 className="text-3xl font-bold text-white">شخصية اليوم</h2>
        </div>
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-portal-blue" />
        </div>
      </section>
    );
  }

  if (!randomCharacter) return null;

  const getRoleBadgeText = (role: string) => {
    if (role.toLowerCase() === "main") return "رئيسي";
    if (role.toLowerCase() === "supporting") return "ثانوي";
    return role;
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-1 h-8 bg-gradient-to-b from-portal-blue to-portal-green rounded-full" />
        <Sparkles className="h-6 w-6 text-portal-blue" />
        <h2 className="text-3xl font-bold text-white">شخصية اليوم</h2>
      </div>
      <Card className="overflow-hidden border-portal-blue/30 bg-gradient-to-br from-card/80 to-card/50 backdrop-blur">
        <div className="grid md:grid-cols-2 gap-6 p-6">
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-gradient-to-b from-portal-dark to-black">
            <img
              src={
                randomCharacter.imageUrl ||
                "/assets/generated/anime-placeholder.dim_300x400.png"
              }
              alt={randomCharacter.nameAr}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src =
                  "/assets/generated/anime-placeholder.dim_300x400.png";
              }}
            />
            <div className="absolute top-4 left-4">
              <Badge className="bg-portal-blue/90 backdrop-blur text-white border-portal-blue/50">
                {getRoleBadgeText(randomCharacter.role)}
              </Badge>
            </div>
          </div>
          <div className="flex flex-col justify-center space-y-4 text-right">
            <div>
              <h3 className="text-3xl font-bold mb-2">
                {randomCharacter.nameAr}
              </h3>
              <p className="text-xl text-muted-foreground">
                {randomCharacter.nameEn}
              </p>
            </div>
            <p className="text-muted-foreground leading-relaxed line-clamp-4">
              {randomCharacter.description || "لا يوجد وصف متاح لهذه الشخصية."}
            </p>
            <div className="flex items-center justify-end gap-2">
              <span className="text-sm text-muted-foreground">ظهر في</span>
              <Badge
                variant="secondary"
                className="bg-portal-green/20 text-portal-green border-portal-green/30"
              >
                {randomCharacter.animeAppearances.length} أنمي
              </Badge>
            </div>
            <Button
              onClick={() => onNavigateToCharacterDetail(randomCharacter.id)}
              className="gap-2 bg-portal-blue hover:bg-portal-blue/90 shadow-lg shadow-portal-blue/30"
            >
              <span>عرض التفاصيل</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </section>
  );
}

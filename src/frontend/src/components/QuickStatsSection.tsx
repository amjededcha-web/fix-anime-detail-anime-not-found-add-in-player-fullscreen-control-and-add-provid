import { Card, CardContent } from "@/components/ui/card";
import { Clock, Heart, TrendingUp, Users } from "lucide-react";
import { useGetFavoriteCharacters } from "../hooks/useFavoriteCharacters";
import { useGetFavorites } from "../hooks/useQueries";
import { useGetWatchedEpisodes } from "../hooks/useWatchedEpisodes";

export default function QuickStatsSection() {
  const { data: favorites = [] } = useGetFavorites();
  const { data: watchedEpisodes = [] } = useGetWatchedEpisodes();
  const { data: favoriteCharacters = [] } = useGetFavoriteCharacters();

  const stats = [
    {
      icon: Heart,
      label: "أنمي مفضل",
      value: favorites.length,
      color: "text-portal-green",
      bgColor: "bg-portal-green/10",
      borderColor: "border-portal-green/30",
    },
    {
      icon: Clock,
      label: "حلقات مشاهدة",
      value: watchedEpisodes.length,
      color: "text-portal-blue",
      bgColor: "bg-portal-blue/10",
      borderColor: "border-portal-blue/30",
    },
    {
      icon: Users,
      label: "شخصيات مفضلة",
      value: favoriteCharacters.length,
      color: "text-portal-green",
      bgColor: "bg-portal-green/10",
      borderColor: "border-portal-green/30",
    },
  ];

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-1 h-8 bg-gradient-to-b from-portal-green to-portal-blue rounded-full" />
        <TrendingUp className="h-6 w-6 text-portal-green" />
        <h2 className="text-3xl font-bold text-white">إحصائياتك</h2>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <Card
            // biome-ignore lint/suspicious/noArrayIndexKey: static list with no reordering
            key={index}
            className={`overflow-hidden border ${stat.borderColor} ${stat.bgColor} backdrop-blur animate-fade-in`}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <CardContent className="p-4 text-center space-y-2">
              <div
                className={`w-12 h-12 mx-auto rounded-full ${stat.bgColor} flex items-center justify-center`}
              >
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className="text-3xl font-bold">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

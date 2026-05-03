interface UserData {
  favorites: string[];
  watchedEpisodes: string[];
  playbackPositions: Array<{ animeId: string; episodeId: string }>;
  favoriteCharacters?: string[];
}

interface Suggestion {
  type: "anime" | "episode" | "genre" | "character";
  title: string;
  description: string;
  animeId?: string;
  characterId?: string;
}

export function generateSuggestions(userData: UserData): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // Check if user has any data
  const hasFavorites = userData.favorites && userData.favorites.length > 0;
  const hasWatched =
    userData.watchedEpisodes && userData.watchedEpisodes.length > 0;
  const hasProgress =
    userData.playbackPositions && userData.playbackPositions.length > 0;
  const hasFavoriteCharacters =
    userData.favoriteCharacters && userData.favoriteCharacters.length > 0;

  if (!hasFavorites && !hasWatched && !hasProgress && !hasFavoriteCharacters) {
    return [
      {
        type: "anime",
        title: "ابدأ باستكشاف الأنميات",
        description:
          "لم تضف أي أنمي للمفضلة بعد. ابدأ بتصفح الأنميات الشائعة والجديدة!",
      },
      {
        type: "character",
        title: "استكشف الشخصيات",
        description: "تصفح شخصيات الأنمي المفضلة وأضفها إلى قائمتك الخاصة.",
      },
      {
        type: "anime",
        title: "استخدم البحث",
        description: "ابحث عن أنميك المفضل باستخدام أيقونة البحث في الأعلى.",
      },
      {
        type: "genre",
        title: "تصفح حسب التصنيف",
        description:
          "اكتشف أنميات جديدة من خلال تصفح التصنيفات المختلفة مثل الأكشن والكوميدي والدراما.",
      },
    ];
  }

  // Suggest continuing watching
  if (hasProgress) {
    const recentProgress = userData.playbackPositions.slice(0, 3);
    for (const pos of recentProgress) {
      suggestions.push({
        type: "episode",
        title: "تابع المشاهدة",
        description: `لديك حلقة لم تكملها من ${pos.animeId}. تابع من حيث توقفت!`,
        animeId: pos.animeId,
      });
    }
  }

  // Suggest checking new episodes for favorites
  if (hasFavorites) {
    suggestions.push({
      type: "anime",
      title: "تحقق من الحلقات الجديدة",
      description: `لديك ${userData.favorites.length} أنمي في المفضلة. تحقق من الحلقات الجديدة في الصفحة الرئيسية.`,
    });
  }

  // Suggest exploring characters
  if (hasFavoriteCharacters && userData.favoriteCharacters) {
    suggestions.push({
      type: "character",
      title: "استكشف شخصيات مشابهة",
      description: `لديك ${userData.favoriteCharacters.length} شخصية في المفضلة. اكتشف شخصيات جديدة من نفس الأنميات.`,
    });
  } else if (hasFavorites) {
    suggestions.push({
      type: "character",
      title: "اكتشف الشخصيات",
      description: "تعرف على شخصيات الأنميات المفضلة لديك وأضفها إلى قائمتك.",
    });
  }

  // Suggest exploring similar content
  if (hasWatched) {
    suggestions.push({
      type: "genre",
      title: "اكتشف أنميات مشابهة",
      description: "بناءً على مشاهداتك، قد تعجبك الأنميات من نفس التصنيفات.",
    });
  }

  // Suggest checking weekly schedule
  suggestions.push({
    type: "anime",
    title: "تحقق من الجدول الأسبوعي",
    description: "اعرف مواعيد عرض الحلقات الجديدة من الأنميات المفضلة لديك.",
  });

  // Suggest exploring seasons
  suggestions.push({
    type: "anime",
    title: "استكشف مواسم الأنمي",
    description: 'تصفح الأنميات حسب الموسم والسنة من قسم "جميع المواسم".',
  });

  return suggestions.slice(0, 6); // Return top 6 suggestions
}

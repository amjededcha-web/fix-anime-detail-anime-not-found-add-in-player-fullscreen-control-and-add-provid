export interface ArcDefinition {
  nameEn: string;
  nameAr: string;
  episodeStart: number;
  episodeEnd: number;
}

const ONE_PIECE_ARCS: ArcDefinition[] = [
  {
    nameEn: "Romance Dawn Arc",
    nameAr: "Romance Dawn Arc",
    episodeStart: 1,
    episodeEnd: 3,
  },
  {
    nameEn: "Orange Town Arc",
    nameAr: "Orange Town Arc",
    episodeStart: 4,
    episodeEnd: 8,
  },
  {
    nameEn: "Syrup Village Arc",
    nameAr: "Syrup Village Arc",
    episodeStart: 9,
    episodeEnd: 18,
  },
  {
    nameEn: "Baratie Arc",
    nameAr: "Baratie Arc",
    episodeStart: 19,
    episodeEnd: 30,
  },
  {
    nameEn: "Arlong Park Arc",
    nameAr: "Arlong Park Arc",
    episodeStart: 31,
    episodeEnd: 44,
  },
  {
    nameEn: "Loguetown Arc",
    nameAr: "Loguetown Arc",
    episodeStart: 45,
    episodeEnd: 53,
  },
  {
    nameEn: "Reverse Mountain Arc",
    nameAr: "Reverse Mountain Arc",
    episodeStart: 54,
    episodeEnd: 61,
  },
  {
    nameEn: "Whisky Peak Arc",
    nameAr: "Whisky Peak Arc",
    episodeStart: 62,
    episodeEnd: 67,
  },
  {
    nameEn: "Little Garden Arc",
    nameAr: "Little Garden Arc",
    episodeStart: 70,
    episodeEnd: 77,
  },
  {
    nameEn: "Drum Island Arc",
    nameAr: "Drum Island Arc",
    episodeStart: 78,
    episodeEnd: 91,
  },
  {
    nameEn: "Alabasta Arc",
    nameAr: "Alabasta Arc",
    episodeStart: 92,
    episodeEnd: 130,
  },
  {
    nameEn: "Skypiea Arc",
    nameAr: "Skypiea Arc",
    episodeStart: 144,
    episodeEnd: 195,
  },
  {
    nameEn: "Water 7 Arc",
    nameAr: "Water 7 Arc",
    episodeStart: 229,
    episodeEnd: 263,
  },
  {
    nameEn: "Enies Lobby Arc",
    nameAr: "Enies Lobby Arc",
    episodeStart: 264,
    episodeEnd: 312,
  },
  {
    nameEn: "Thriller Bark Arc",
    nameAr: "Thriller Bark Arc",
    episodeStart: 337,
    episodeEnd: 381,
  },
  {
    nameEn: "Sabaody Archipelago Arc",
    nameAr: "Sabaody Archipelago Arc",
    episodeStart: 385,
    episodeEnd: 405,
  },
  {
    nameEn: "Marineford Arc",
    nameAr: "Marineford Arc",
    episodeStart: 457,
    episodeEnd: 489,
  },
  {
    nameEn: "Fish-Man Island Arc",
    nameAr: "Fish-Man Island Arc",
    episodeStart: 523,
    episodeEnd: 574,
  },
  {
    nameEn: "Dressrosa Arc",
    nameAr: "Dressrosa Arc",
    episodeStart: 629,
    episodeEnd: 746,
  },
  {
    nameEn: "Whole Cake Island Arc",
    nameAr: "Whole Cake Island Arc",
    episodeStart: 783,
    episodeEnd: 877,
  },
  {
    nameEn: "Wano Country Arc",
    nameAr: "Wano Country Arc",
    episodeStart: 890,
    episodeEnd: 1085,
  },
  {
    nameEn: "Egghead Arc",
    nameAr: "Egghead Arc",
    episodeStart: 1086,
    episodeEnd: 1200,
  },
];

const DEFAULT_ARC: ArcDefinition = {
  nameEn: "All Episodes",
  nameAr: "جميع الحلقات",
  episodeStart: 1,
  episodeEnd: 99999,
};

export function getArcsForAnime(animeTitle: string): ArcDefinition[] {
  const title = animeTitle.toLowerCase();
  if (title.includes("one piece")) {
    return ONE_PIECE_ARCS;
  }
  return [DEFAULT_ARC];
}

export function groupEpisodesByArc(
  episodeNumbers: number[],
  arcs: ArcDefinition[],
): { arc: ArcDefinition; episodes: number[] }[] {
  const result: { arc: ArcDefinition; episodes: number[] }[] = [];

  for (const arc of arcs) {
    const arcEpisodes = episodeNumbers.filter(
      (ep) => ep >= arc.episodeStart && ep <= arc.episodeEnd,
    );
    if (arcEpisodes.length > 0) {
      result.push({ arc, episodes: arcEpisodes });
    }
  }

  // Episodes not matched by any arc
  const matchedEpisodes = new Set(result.flatMap((r) => r.episodes));
  const unmatched = episodeNumbers.filter((ep) => !matchedEpisodes.has(ep));
  if (unmatched.length > 0) {
    result.push({
      arc: DEFAULT_ARC,
      episodes: unmatched,
    });
  }

  return result;
}

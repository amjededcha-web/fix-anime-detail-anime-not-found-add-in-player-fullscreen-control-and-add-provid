export interface FreeSource {
  name: string;
  url: string;
  icon?: string;
}

export function buildFreeSourceLinks(
  animeTitle: string,
  _episodeNumber?: number,
): FreeSource[] {
  const encodedTitle = encodeURIComponent(animeTitle);

  const sources: FreeSource[] = [
    {
      name: "WitAnime",
      url: `https://witanime.com/?search_param=animes&s=${encodedTitle}`,
    },
    {
      name: "Anime Slayer",
      url: `https://animeslayer.net/?search=${encodedTitle}`,
    },
    {
      name: "Anime Fire",
      url: `https://animefire.plus/search?q=${encodedTitle}`,
    },
    {
      name: "Anime4up",
      url: `https://anime4up.cam/?search=${encodedTitle}`,
    },
  ];

  return sources;
}

export function getSourceSearchUrl(
  sourceName: string,
  animeTitle: string,
): string {
  const encodedTitle = encodeURIComponent(animeTitle);

  const sourceUrls: Record<string, string> = {
    WitAnime: `https://witanime.com/?search_param=animes&s=${encodedTitle}`,
    "Anime Slayer": `https://animeslayer.net/?search=${encodedTitle}`,
    "Anime Fire": `https://animefire.plus/search?q=${encodedTitle}`,
    Anime4up: `https://anime4up.cam/?search=${encodedTitle}`,
  };

  return (
    sourceUrls[sourceName] ||
    `https://www.google.com/search?q=${encodedTitle}+anime`
  );
}

export function getBestFallbackSourceUrl(animeTitle: string): string {
  return getSourceSearchUrl("WitAnime", animeTitle);
}

export function getSafeFallbackVideoUrl(): string {
  return "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
}

// Episode media URL mapping for anime series
// Maps anime titles to their episode URLs

export interface EpisodeEntry {
  episodeNumber: number;
  title: string;
  url: string;
  translationStatus?: string;
}

// Normalize title for consistent matching
export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[:\-–—]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/[^\w\s]/g, "")
    .trim();
}

// Episode map keyed by normalized title
const EPISODE_MAP: Record<string, EpisodeEntry[]> = {
  "dead account": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/Video/11862/1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/Video/11862/2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/Video/11862/3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/Video/11862/4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/Video/11862/5.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 6,
      title: "الحلقة 6",
      url: "https://server.sanime.net/Video/11862/6SD.mp4",
      translationStatus: "مترجم",
    },
  ],
  "fate strange fake": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/Video/11624/1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/Video/11624/2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/Video/11624/3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/Video/11624/4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/Video/11624/5SD.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 6,
      title: "الحلقة 6",
      url: "https://server.sanime.net/Video/11624/6.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 7,
      title: "الحلقة 7",
      url: "https://server.sanime.net/Video/11624/7.mp4",
      translationStatus: "مترجم",
    },
  ],
  "jingai kyoushitsu no ningengirai kyoushi": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/Video/11864/1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/Video/11864/2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/Video/11864/3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/Video/11864/4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/Video/11864/5.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 6,
      title: "الحلقة 6",
      url: "https://server.sanime.net/Video/11864/6.mp4",
      translationStatus: "مترجم",
    },
  ],
  "trigun stargaze": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/Video/11863/1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/Video/11863/2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/Video/11863/3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/Video/11863/4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/Video/11863/5.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 6,
      title: "الحلقة 6",
      url: "https://server.sanime.net/Video/11863/6.mp4",
      translationStatus: "مترجم",
    },
  ],
  "hell mode yarikomizuki no gamer wa hai settei no isekai de musou suru": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/Video/11873/1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/Video/11873/2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/Video/11873/3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/Video/11873/4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/Video/11873/5.mp4",
      translationStatus: "مترجم",
    },
  ],
  "hell mode yarikomizuki no gamer": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/Video/11873/1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/Video/11873/2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/Video/11873/3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/Video/11873/4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/Video/11873/5.mp4",
      translationStatus: "مترجم",
    },
  ],
  "jigokuraku 2nd season": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/jigokuraku-2nd-season-episode-1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/jigokuraku-2nd-season-episode-2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/jigokuraku-2nd-season-episode-3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/jigokuraku-2nd-season-episode-4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/jigokuraku-2nd-season-episode-5.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 6,
      title: "الحلقة 6",
      url: "https://server.sanime.net/jigokuraku-2nd-season-episode-6.mp4",
      translationStatus: "مترجم",
    },
  ],
  "kaya chan wa kowakunai": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/kaya-chan-episode-1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/kaya-chan-episode-2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/kaya-chan-episode-3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/kaya-chan-episode-4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/kaya-chan-episode-5.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 6,
      title: "الحلقة 6",
      url: "https://server.sanime.net/kaya-chan-episode-6.mp4",
      translationStatus: "مترجم",
    },
  ],
  "oshi no ko 3rd season": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/oshi-no-ko-s3-episode-1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/oshi-no-ko-s3-episode-2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/oshi-no-ko-s3-episode-3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/oshi-no-ko-s3-episode-4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/oshi-no-ko-s3-episode-5.mp4",
      translationStatus: "مترجم",
    },
  ],
  "golden kamuy saishuushou": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/golden-kamuy-episode-1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/golden-kamuy-episode-2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/golden-kamuy-episode-3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/golden-kamuy-episode-4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/golden-kamuy-episode-5.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 6,
      title: "الحلقة 6",
      url: "https://server.sanime.net/golden-kamuy-episode-6.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 7,
      title: "الحلقة 7",
      url: "https://server.sanime.net/golden-kamuy-episode-7.mp4",
      translationStatus: "مترجم",
    },
  ],
  "medalist 2nd season": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/medalist-2nd-season-episode-1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/medalist-2nd-season-episode-2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/medalist-2nd-season-episode-3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/medalist-2nd-season-episode-4.mp4",
      translationStatus: "مترجم",
    },
  ],
  "majutsushi kunon wa mieteiru": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/majutsushi-kunon-episode-1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/majutsushi-kunon-episode-2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/majutsushi-kunon-episode-3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/majutsushi-kunon-episode-4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/majutsushi-kunon-episode-5.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 6,
      title: "الحلقة 6",
      url: "https://server.sanime.net/majutsushi-kunon-episode-6.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 7,
      title: "الحلقة 7",
      url: "https://server.sanime.net/majutsushi-kunon-episode-7.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 8,
      title: "الحلقة 8",
      url: "https://server.sanime.net/majutsushi-kunon-episode-8.mp4",
      translationStatus: "مترجم",
    },
  ],
  "vigilante boku no hero academia illegals 2nd season": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/vigilante-hero-episode-1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/vigilante-hero-episode-2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/vigilante-hero-episode-3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/vigilante-hero-episode-4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/vigilante-hero-episode-5.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 6,
      title: "الحلقة 6",
      url: "https://server.sanime.net/vigilante-hero-episode-6.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 7,
      title: "الحلقة 7",
      url: "https://server.sanime.net/vigilante-hero-episode-7.mp4",
      translationStatus: "مترجم",
    },
  ],
  "mayonaka heart tune": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/mayonaka-heart-episode-1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/mayonaka-heart-episode-2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/mayonaka-heart-episode-3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/mayonaka-heart-episode-4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/mayonaka-heart-episode-5.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 6,
      title: "الحلقة 6",
      url: "https://server.sanime.net/mayonaka-heart-episode-6.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 7,
      title: "الحلقة 7",
      url: "https://server.sanime.net/mayonaka-heart-episode-7.mp4",
      translationStatus: "مترجم",
    },
  ],
  "ikoku nikki": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/ikoku-nikki-episode-1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2",
      url: "https://server.sanime.net/ikoku-nikki-episode-2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3",
      url: "https://server.sanime.net/ikoku-nikki-episode-3.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 4,
      title: "الحلقة 4",
      url: "https://server.sanime.net/ikoku-nikki-episode-4.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 5,
      title: "الحلقة 5",
      url: "https://server.sanime.net/ikoku-nikki-episode-5.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 6,
      title: "الحلقة 6",
      url: "https://server.sanime.net/ikoku-nikki-episode-6.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 7,
      title: "الحلقة 7",
      url: "https://server.sanime.net/ikoku-nikki-episode-7.mp4",
      translationStatus: "مترجم",
    },
  ],
  "circlet princess": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://sample-videos.com/circlet-princess-episode-1.mp4",
      translationStatus: "خام",
    },
  ],
  "attack on titan": [
    {
      episodeNumber: 1,
      title: "الحلقة 1 - To You, in 2000 Years",
      url: "https://server.sanime.net/aot-episode-1.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 2,
      title: "الحلقة 2 - That Day",
      url: "https://server.sanime.net/aot-episode-2.mp4",
      translationStatus: "مترجم",
    },
    {
      episodeNumber: 3,
      title: "الحلقة 3 - A Dim Light Amid Despair",
      url: "https://server.sanime.net/aot-episode-3.mp4",
      translationStatus: "مترجم",
    },
  ],
  "jujutsu kaisen shimetsu kaiyuu zenpen": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/Video/11854/1.mp4",
      translationStatus: "مترجم",
    },
  ],
  "jujutsu kaisen": [
    {
      episodeNumber: 1,
      title: "الحلقة 1",
      url: "https://server.sanime.net/Video/11854/1.mp4",
      translationStatus: "مترجم",
    },
  ],
};

/**
 * Get episodes for an anime by trying multiple title variants.
 * Returns null if no mapping found.
 */
export function getEpisodesForAnime(
  title: string,
  titleEnglish?: string,
  titleArabic?: string,
): EpisodeEntry[] | null {
  const titlesToTry = [title, titleEnglish, titleArabic].filter(
    Boolean,
  ) as string[];

  for (const t of titlesToTry) {
    const normalized = normalizeTitle(t);
    if (EPISODE_MAP[normalized]) {
      return EPISODE_MAP[normalized];
    }
  }

  // Try partial matching as fallback
  for (const t of titlesToTry) {
    const normalized = normalizeTitle(t);
    for (const key of Object.keys(EPISODE_MAP)) {
      if (normalized.includes(key) || key.includes(normalized)) {
        return EPISODE_MAP[key];
      }
    }
  }

  return null;
}

/**
 * Get a single episode URL for a given anime title and episode number.
 */
export function getEpisodeUrl(
  animeTitle: string,
  episodeNumber: number,
): string | null {
  const episodes = getEpisodesForAnime(animeTitle);
  if (!episodes) return null;
  const episode = episodes.find((e) => e.episodeNumber === episodeNumber);
  return episode?.url || null;
}

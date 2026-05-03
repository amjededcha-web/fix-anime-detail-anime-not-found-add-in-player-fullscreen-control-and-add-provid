// Genre translation mapping from English to Arabic
// Used for displaying genre labels in Arabic while keeping internal logic in English

const GENRE_TRANSLATIONS: Record<string, string> = {
  // Common genres
  Action: "أكشن",
  Adventure: "مغامرة",
  Comedy: "كوميديا",
  Drama: "دراما",
  Fantasy: "خيال",
  Horror: "رعب",
  Mystery: "غموض",
  Romance: "رومانسي",
  "Sci-Fi": "خيال علمي",
  "Slice of Life": "شريحة من الحياة",
  Sports: "رياضة",
  Supernatural: "خارق للطبيعة",
  Thriller: "إثارة",

  // Additional genres
  Mecha: "ميكا",
  Music: "موسيقى",
  Psychological: "نفسي",
  School: "مدرسة",
  Shounen: "شونين",
  Shoujo: "شوجو",
  Seinen: "سينين",
  Josei: "جوسي",
  Kids: "أطفال",
  Historical: "تاريخي",
  Military: "عسكري",
  Police: "شرطة",
  Space: "فضاء",
  Vampire: "مصاص دماء",
  "Martial Arts": "فنون قتالية",
  "Super Power": "قوى خارقة",
  Magic: "سحر",
  Game: "ألعاب",
  Demons: "شياطين",
  Samurai: "ساموراي",
  Harem: "حريم",
  Parody: "محاكاة ساخرة",
  Cars: "سيارات",
  Dementia: "جنون",
  Ecchi: "إيتشي",
  Hentai: "هنتاي",
  Isekai: "عالم آخر",
  Gourmet: "طعام",
  "Work Life": "حياة العمل",
  Suspense: "تشويق",
  "Award Winning": "حائز على جوائز",
  "Avant Garde": "طليعي",
  "Boys Love": "حب الأولاد",
  "Girls Love": "حب البنات",
  Erotica: "إيروتيكا",
  "Adult Cast": "طاقم بالغ",
  Anthropomorphic: "بشري الشكل",
  CGDCT: "فتيات لطيفات",
  Childcare: "رعاية الأطفال",
  "Combat Sports": "رياضات قتالية",
  Crossdressing: "تنكر",
  Delinquents: "منحرفون",
  Detective: "تحقيق",
  Educational: "تعليمي",
  "Gag Humor": "فكاهة",
  Gore: "دموي",
  "High Stakes Game": "لعبة عالية المخاطر",
  "Idols (Female)": "أيدول (إناث)",
  "Idols (Male)": "أيدول (ذكور)",
  Iyashikei: "إياشيكي",
  "Love Polygon": "مثلث حب",
  "Magical Sex Shift": "تحول جنسي سحري",
  "Mahou Shoujo": "فتاة سحرية",
  Medical: "طبي",
  Memoir: "مذكرات",
  Mythology: "أساطير",
  "Organized Crime": "جريمة منظمة",
  "Otaku Culture": "ثقافة أوتاكو",
  "Performing Arts": "فنون أدائية",
  Pets: "حيوانات أليفة",
  Reincarnation: "تناسخ",
  "Reverse Harem": "حريم عكسي",
  "Romantic Subtext": "نص رومانسي ضمني",
  Showbiz: "عالم الترفيه",
  "Strategy Game": "لعبة استراتيجية",
  Survival: "بقاء",
  "Team Sports": "رياضات جماعية",
  "Time Travel": "سفر عبر الزمن",
  "Video Game": "ألعاب فيديو",
  "Visual Arts": "فنون بصرية",
  Workplace: "مكان العمل",
};

/**
 * Translates an English genre name to Arabic
 * @param genreName - The English genre name
 * @returns The Arabic translation, or the original name if no translation exists
 */
export function translateGenre(genreName: string): string {
  return GENRE_TRANSLATIONS[genreName] || genreName;
}

/**
 * Translates multiple genre names to Arabic
 * @param genreNames - Array of English genre names
 * @returns Array of Arabic translations
 */
export function translateGenres(genreNames: string[]): string[] {
  return genreNames.map(translateGenre);
}

import type { AnimeCharacter } from "../types/backendTypes";

export interface SearchableCharacter extends AnimeCharacter {
  [key: string]: unknown;
}

/**
 * Ranks a character match by relevance:
 * 0 = exact name match (highest)
 * 1 = name starts with query
 * 2 = name contains query
 * 3 = description contains query
 * 4 = no match (filtered out)
 */
function getRelevanceScore(character: AnimeCharacter, query: string): number {
  const q = query.toLowerCase().trim();
  if (!q) return 0;

  const nameAr = character.nameAr.toLowerCase();
  const nameEn = character.nameEn.toLowerCase();
  const desc = character.description.toLowerCase();

  // Exact match
  if (nameAr === q || nameEn === q) return 0;

  // Starts with
  if (nameAr.startsWith(q) || nameEn.startsWith(q)) return 1;

  // Contains in name
  if (nameAr.includes(q) || nameEn.includes(q)) return 2;

  // Contains in description
  if (desc.includes(q)) return 3;

  return 4;
}

/**
 * Performs client-side fuzzy/partial match search over character names and descriptions.
 * Matches against nameAr, nameEn, and description fields.
 * Results are ranked by relevance (exact matches first).
 */
export function searchCharactersLocally<T extends AnimeCharacter>(
  characters: T[],
  query: string,
): T[] {
  const q = query.toLowerCase().trim();
  if (!q) return characters;

  const scored = characters
    .map((c) => ({ character: c, score: getRelevanceScore(c, q) }))
    .filter((item) => item.score < 4);

  scored.sort((a, b) => a.score - b.score);

  return scored.map((item) => item.character);
}

/**
 * Returns up to `limit` character name suggestions matching the query.
 * Checks both Arabic and English names.
 */
export function getCharacterSuggestions<T extends AnimeCharacter>(
  characters: T[],
  query: string,
  limit = 6,
): T[] {
  const q = query.toLowerCase().trim();
  if (q.length < 2) return [];

  const results = searchCharactersLocally(characters, q);
  return results.slice(0, limit);
}

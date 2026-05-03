import { useCallback, useRef, useState } from "react";

export interface AniListCharacter {
  id: string;
  nameAr: string;
  nameEn: string;
  imageUrl: string;
  role: string;
  description: string;
  animeAppearances: string[];
  likesCount: number;
  likesFormatted: string;
  animeTitles: Array<{ romaji: string; arabic: string | null }>;
}

interface PageInfo {
  hasNextPage: boolean;
  currentPage: number;
  total: number;
}

interface UseAniListCharactersResult {
  characters: AniListCharacter[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasNextPage: boolean;
  currentPage: number;
  totalLoaded: number;
  error: string | null;
  loadMore: () => void;
}

const ANILIST_ENDPOINT = "https://graphql.anilist.co";
const PER_PAGE = 50;

const POPULAR_CHARACTERS_QUERY = `
  query PopularCharacters($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        hasNextPage
        currentPage
        total
      }
      characters(sort: FAVOURITES_DESC) {
        id
        name {
          full
          native
        }
        image {
          large
          medium
        }
        description(asHtml: false)
        favourites
        media(sort: POPULARITY_DESC, perPage: 3) {
          nodes {
            title {
              romaji
              native
              english
            }
            type
          }
        }
      }
    }
  }
`;

function formatLikes(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${Math.round(count / 1_000)}K`;
  return count.toString();
}

function stripHtml(str: string): string {
  return str
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .trim();
}

interface RawCharacter {
  id: number;
  name: { full: string; native: string | null };
  image: { large: string; medium: string };
  description: string | null;
  favourites: number;
  media: {
    nodes: Array<{
      title: { romaji: string; native: string | null; english: string | null };
      type: string;
    }>;
  };
}

function transformCharacter(raw: RawCharacter): AniListCharacter {
  const animeNodes = raw.media?.nodes?.filter((n) => n.type === "ANIME") ?? [];
  const animeTitles = animeNodes.map((n) => ({
    romaji: n.title.romaji ?? "",
    arabic: n.title.native ?? null,
  }));
  const animeAppearances = animeNodes.map((n) => n.title.romaji ?? "");

  return {
    id: `anilist-${raw.id}`,
    nameAr: raw.name.full ?? "",
    nameEn: raw.name.native ?? raw.name.full ?? "",
    imageUrl: raw.image?.large ?? raw.image?.medium ?? "",
    role: "Main",
    description: raw.description ? stripHtml(raw.description) : "",
    animeAppearances,
    likesCount: raw.favourites ?? 0,
    likesFormatted: formatLikes(raw.favourites ?? 0),
    animeTitles,
  };
}

async function fetchPage(
  page: number,
): Promise<{ characters: AniListCharacter[]; pageInfo: PageInfo }> {
  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query: POPULAR_CHARACTERS_QUERY,
      variables: { page, perPage: PER_PAGE },
    }),
  });

  if (!response.ok) {
    throw new Error(`AniList API error: ${response.status}`);
  }

  const json = await response.json();

  if (json.errors) {
    throw new Error(json.errors[0]?.message ?? "AniList API error");
  }

  const pageData = json?.data?.Page;
  const characters: AniListCharacter[] = (pageData?.characters ?? []).map(
    transformCharacter,
  );
  const pageInfo: PageInfo = pageData?.pageInfo ?? {
    hasNextPage: false,
    currentPage: page,
    total: 0,
  };

  return { characters, pageInfo };
}

export function useAniListCharacters(): UseAniListCharactersResult {
  const [characters, setCharacters] = useState<AniListCharacter[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const loadedPagesRef = useRef<Set<number>>(new Set());
  const isInitialized = useRef(false);

  const loadPage = useCallback(async (page: number, isFirst: boolean) => {
    if (loadedPagesRef.current.has(page)) return;
    loadedPagesRef.current.add(page);

    if (isFirst) {
      setIsLoading(true);
    } else {
      setIsLoadingMore(true);
    }
    setError(null);

    try {
      const { characters: newChars, pageInfo } = await fetchPage(page);
      setCharacters((prev) => {
        // Deduplicate by id
        const existingIds = new Set(prev.map((c) => c.id));
        const unique = newChars.filter((c) => !existingIds.has(c.id));
        return [...prev, ...unique];
      });
      setHasNextPage(pageInfo.hasNextPage);
      setCurrentPage(pageInfo.currentPage);
    } catch (err) {
      loadedPagesRef.current.delete(page);
      setError(err instanceof Error ? err.message : "حدث خطأ في جلب الشخصيات");
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  // Auto-load first page on mount
  if (!isInitialized.current) {
    isInitialized.current = true;
    loadPage(1, true);
  }

  const loadMore = useCallback(() => {
    const nextPage = currentPage + 1;
    if (
      !isLoadingMore &&
      hasNextPage &&
      !loadedPagesRef.current.has(nextPage)
    ) {
      loadPage(nextPage, false);
    }
  }, [currentPage, isLoadingMore, hasNextPage, loadPage]);

  return {
    characters,
    isLoading,
    isLoadingMore,
    hasNextPage,
    currentPage,
    totalLoaded: characters.length,
    error,
    loadMore,
  };
}

export function useAniListCharacterById(aniListId: number | null) {
  const [character, setCharacter] = useState<AniListCharacter | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fetchedId = useRef<number | null>(null);

  if (aniListId !== null && fetchedId.current !== aniListId && !isLoading) {
    fetchedId.current = aniListId;
    setIsLoading(true);
    setError(null);

    const query = `
      query GetCharacter($id: Int) {
        Character(id: $id) {
          id
          name { full native }
          image { large medium }
          description(asHtml: false)
          favourites
          media(sort: POPULARITY_DESC, perPage: 5) {
            nodes {
              title { romaji native english }
              type
            }
          }
        }
      }
    `;

    fetch(ANILIST_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ query, variables: { id: aniListId } }),
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.errors)
          throw new Error(json.errors[0]?.message ?? "AniList error");
        const raw: RawCharacter = json?.data?.Character;
        if (!raw) throw new Error("Character not found");
        setCharacter(transformCharacter(raw));
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "حدث خطأ");
      })
      .finally(() => setIsLoading(false));
  }

  return { character, isLoading, error };
}

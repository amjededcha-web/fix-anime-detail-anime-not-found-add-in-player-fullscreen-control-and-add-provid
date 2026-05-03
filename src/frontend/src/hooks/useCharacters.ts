import { useQuery } from "@tanstack/react-query";
import type {
  AnimeCharacter,
  CharacterSearchResult,
} from "../types/backendTypes";
import { useActor } from "./useActor";

export function useGetAllCharacters() {
  const { actor, isFetching } = useActor();

  return useQuery<AnimeCharacter[]>({
    queryKey: ["allCharacters"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCharacters();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCharacter(characterId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<AnimeCharacter | null>({
    queryKey: ["character", characterId],
    queryFn: async () => {
      if (!actor || !characterId) return null;
      return actor.getCharacter(characterId);
    },
    enabled: !!actor && !isFetching && !!characterId,
  });
}

export function useGetCharactersByAnime(animeId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<AnimeCharacter[]>({
    queryKey: ["charactersByAnime", animeId],
    queryFn: async () => {
      if (!actor || !animeId) return [];
      return actor.getCharactersByAnime(animeId);
    },
    enabled: !!actor && !isFetching && !!animeId,
  });
}

export function useSearchCharacters(searchText: string) {
  const { actor, isFetching } = useActor();

  return useQuery<CharacterSearchResult>({
    queryKey: ["searchCharacters", searchText],
    queryFn: async () => {
      if (!actor || !searchText.trim()) {
        return { totalCount: BigInt(0), foundCharacters: [] };
      }
      return actor.searchCharacters(searchText);
    },
    enabled: !!actor && !isFetching && searchText.trim().length > 0,
  });
}

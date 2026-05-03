import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { AnimeCharacter } from "../types/backendTypes";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useGetFavoriteCharacters() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<AnimeCharacter[]>({
    queryKey: ["favoriteCharacters"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFavoriteCharacters();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useAddFavoriteCharacter() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (characterId: string) => {
      if (!actor) throw new Error("Actor not available");
      if (!identity) throw new Error("يجب تسجيل الدخول لإضافة شخصية للمفضلة");
      return actor.addFavoriteCharacter(characterId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favoriteCharacters"] });
      toast.success("تمت الإضافة إلى المفضلة");
    },
    onError: (error: any) => {
      if (
        error.message?.includes("authenticated") ||
        error.message?.includes("تسجيل الدخول")
      ) {
        toast.error("يجب تسجيل الدخول أولاً");
      }
    },
  });
}

export function useRemoveFavoriteCharacter() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (characterId: string) => {
      if (!actor) throw new Error("Actor not available");
      if (!identity)
        throw new Error("يجب تسجيل الدخول لإزالة شخصية من المفضلة");
      return actor.removeFavoriteCharacter(characterId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favoriteCharacters"] });
      toast.success("تمت الإزالة من المفضلة");
    },
  });
}

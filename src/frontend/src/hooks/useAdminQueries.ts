import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AdminAnime,
  AdminAnimeResult,
  AdminEpisode,
  AdminEpisodeResult,
  DeleteResult,
} from "../types/adminTypes";
import { useActor } from "./useActor";

export function useGetAdminAnimes() {
  const { actor, isFetching } = useActor();
  return useQuery<AdminAnime[]>({
    queryKey: ["adminAnimes"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as any).getAdminAnimes();
    },
    enabled: !!actor && !isFetching,
    staleTime: 1000 * 60 * 2,
  });
}

export function useGetAdminEpisodesByAnime(animeId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<AdminEpisode[]>({
    queryKey: ["adminEpisodes", animeId],
    queryFn: async () => {
      if (!actor || !animeId) return [];
      return (actor as any).getAdminEpisodesByAnime(animeId);
    },
    enabled: !!actor && !isFetching && !!animeId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useGetAllAdminEpisodes() {
  const { actor, isFetching } = useActor();
  return useQuery<AdminEpisode[]>({
    queryKey: ["allAdminEpisodes"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as any).getAllAdminEpisodes();
    },
    enabled: !!actor && !isFetching,
    staleTime: 1000 * 60 * 2,
  });
}

export function useAddAdminAnime() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      name: string;
      imageUrl: string;
      description: string;
      genre: string;
      adminPassword: string;
    }): Promise<AdminAnimeResult> => {
      if (!actor) throw new Error("Actor not available");
      return (actor as any).addAdminAnime(
        params.name,
        params.imageUrl,
        params.description,
        params.genre,
        params.adminPassword,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminAnimes"] });
    },
  });
}

export function useAddAdminEpisode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      animeId: string;
      episodeNumber: number;
      title: string;
      videoUrl: string;
      subtitleText: string;
      subtitleUrl: string;
      thumbnail: string;
      description: string;
      adminPassword: string;
    }): Promise<AdminEpisodeResult> => {
      if (!actor) throw new Error("Actor not available");
      return (actor as any).addAdminEpisode(
        params.animeId,
        BigInt(params.episodeNumber),
        params.title,
        params.videoUrl,
        params.subtitleText,
        params.subtitleUrl,
        params.thumbnail,
        params.description,
        params.adminPassword,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allAdminEpisodes"] });
      queryClient.invalidateQueries({ queryKey: ["adminEpisodes"] });
    },
  });
}

export function useDeleteAdminAnime() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: string;
      adminPassword: string;
    }): Promise<DeleteResult> => {
      if (!actor) throw new Error("Actor not available");
      return (actor as any).deleteAdminAnime(params.id, params.adminPassword);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminAnimes"] });
      queryClient.invalidateQueries({ queryKey: ["allAdminEpisodes"] });
    },
  });
}

export function useDeleteAdminEpisode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: string;
      adminPassword: string;
    }): Promise<DeleteResult> => {
      if (!actor) throw new Error("Actor not available");
      return (actor as any).deleteAdminEpisode(params.id, params.adminPassword);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allAdminEpisodes"] });
      queryClient.invalidateQueries({ queryKey: ["adminEpisodes"] });
    },
  });
}

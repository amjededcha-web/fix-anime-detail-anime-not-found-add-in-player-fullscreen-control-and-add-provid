export interface AdminAnime {
  id: string;
  name: string;
  imageUrl: string;
  description: string;
  genre: string;
  createdAt: bigint;
}

export interface AdminEpisode {
  id: string;
  animeId: string;
  episodeNumber: bigint;
  title: string;
  videoUrl: string;
  subtitleText: string;
  subtitleUrl: string;
  thumbnail: string;
  description: string;
  createdAt: bigint;
}

export type AdminAnimeResult =
  | { __kind__: "success" }
  | { __kind__: "invalidPassword" }
  | { __kind__: "error"; error: string };

export type AdminEpisodeResult =
  | { __kind__: "success" }
  | { __kind__: "invalidPassword" }
  | { __kind__: "error"; error: string };

export type DeleteResult =
  | { __kind__: "success" }
  | { __kind__: "invalidPassword" }
  | { __kind__: "notFound" };

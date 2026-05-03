/**
 * Local type definitions for backend data structures.
 * These types mirror the actual field names used throughout the frontend.
 */

export interface AnimeCharacter {
  id: string;
  nameAr: string;
  nameEn: string;
  imageUrl: string;
  role: string;
  description: string;
  animeAppearances: string[];
}

export interface CharacterSearchResult {
  totalCount: bigint;
  foundCharacters: AnimeCharacter[];
}

export interface UserProfile {
  name: string;
  username?: string;
  displayName?: string;
  country?: string;
  birthday?: string;
  bio?: string;
  avatarUrl?: string;
  createdAt?: bigint;
}

export interface Comment {
  id: string;
  animeId: string;
  episodeId: string;
  author: string;
  content: string;
  timestamp: bigint;
  likes: bigint;
}

export interface RatingStats {
  average: number;
  count: bigint;
}

export interface DownloadLinks {
  apk: string;
  ipa: string;
}

export interface UserSettings {
  showSensitiveContent: boolean;
  notificationsEnabled: boolean;
  language?: string;
  autoplay?: boolean;
  defaultQuality?: string;
  subtitlesEnabled?: boolean;
  playbackSpeed?: number;
}

export interface PlaybackPosition {
  animeId: string;
  episodeId: string;
  seconds: number;
  watchedAt?: bigint;
}

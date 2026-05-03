import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface PlaybackPosition {
    seconds: bigint;
    episodeId: string;
    animeId: string;
    updatedAt: Time;
}
export interface DownloadLinks {
    apk: string;
    ipa: string;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface EpisodeMeta {
    url: string;
    title: string;
    domain: string;
    season: bigint;
    episodeNumber: bigint;
}
export interface RatingStats {
    count: bigint;
    average: number;
}
export interface ProjectFiles {
    apk?: ExternalBlob;
    ipa?: ExternalBlob;
    pdf?: ExternalBlob;
    zip?: ExternalBlob;
}
export interface Comment {
    content: string;
    author: string;
    timestamp: Time;
}
export interface CharacterSearchResult {
    totalCount: bigint;
    foundCharacters: Array<AnimeCharacter>;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface AdminEpisode {
    id: string;
    title: string;
    thumbnail: string;
    createdAt: bigint;
    subtitleUrl: string;
    description: string;
    animeId: string;
    subtitleText: string;
    episodeNumber: bigint;
    videoUrl: string;
}
export interface AdminAnime {
    id: string;
    name: string;
    createdAt: bigint;
    description: string;
    imageUrl: string;
    genre: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface UserSettings {
    notificationsEnabled: boolean;
    showSensitiveContent: boolean;
}
export interface AnimeCharacter {
    id: string;
    nameAr: string;
    nameEn: string;
    animeAppearances: Array<string>;
    role: string;
    description: string;
    imageUrl: string;
}
export type LoginResponse = {
    __kind__: "invalidInput";
    invalidInput: null;
} | {
    __kind__: "success";
    success: string;
} | {
    __kind__: "userNotExists";
    userNotExists: null;
} | {
    __kind__: "invalidCredentials";
    invalidCredentials: null;
};
export interface UserProfile {
    name: string;
}
export enum RegisterResponse {
    invalidInput = "invalidInput",
    userExists = "userExists",
    success = "success"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addAdminAnime(anime: AdminAnime): Promise<void>;
    addAdminEpisode(episode: AdminEpisode): Promise<void>;
    addCharacter(character: AnimeCharacter): Promise<void>;
    addComment(animeId: string, episodeId: string, author: string, content: string): Promise<void>;
    addFavorite(animeId: string): Promise<void>;
    addFavoriteCharacter(characterId: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteAccount(): Promise<void>;
    deleteAdminAnime(animeId: string): Promise<void>;
    deleteAdminEpisode(episodeId: string): Promise<void>;
    fetchAnimeData(apiUrl: string): Promise<string>;
    getAdminAnimes(): Promise<Array<AdminAnime>>;
    getAdminEpisodesByAnime(animeId: string): Promise<Array<AdminEpisode>>;
    getAllAdminEpisodes(): Promise<Array<AdminEpisode>>;
    getAllCharacters(): Promise<Array<AnimeCharacter>>;
    getAllPlaybackPositions(): Promise<Array<PlaybackPosition>>;
    getAnnouncements(): Promise<string>;
    getAppStats(): Promise<{
        totalAppVisits: bigint;
        uniqueUsers: bigint;
    }>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getChangelog(): Promise<string>;
    getCharacter(characterId: string): Promise<AnimeCharacter | null>;
    getCharactersByAnime(animeId: string): Promise<Array<AnimeCharacter>>;
    getComments(animeId: string, episodeId: string): Promise<Array<Comment>>;
    getContinueWatching(): Promise<Array<PlaybackPosition>>;
    getDownloadLinks(): Promise<DownloadLinks | null>;
    getEpisodesForAnime(animeTitle: string): Promise<Array<EpisodeMeta>>;
    getFavoriteCharacters(): Promise<Array<AnimeCharacter>>;
    getFavorites(): Promise<Array<string>>;
    getFavoritesAndWatched(): Promise<{
        watched: Array<string>;
        favorites: Array<string>;
    }>;
    getFavoritesAndWatchedCharacters(): Promise<{
        watched: Array<string>;
        favorites: Array<AnimeCharacter>;
    }>;
    getLatestEpisodes(limit: bigint): Promise<Array<AdminEpisode>>;
    getPlaybackPosition(animeId: string, episodeId: string): Promise<PlaybackPosition | null>;
    getProjectFiles(): Promise<ProjectFiles>;
    getRatingStats(): Promise<RatingStats>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserSettings(): Promise<UserSettings | null>;
    getVersionCompatibility(): Promise<string>;
    getWatchedEpisodes(): Promise<Array<string>>;
    importCharactersFromExternal(apiUrl: string): Promise<string>;
    isCallerAdmin(): Promise<boolean>;
    login(_username: string, _password: string): Promise<LoginResponse>;
    markEpisodeWatched(animeId: string, episodeId: string): Promise<void>;
    notifyAppVisit(): Promise<void>;
    register(_username: string, _password: string): Promise<RegisterResponse>;
    removeFavorite(animeId: string): Promise<void>;
    removeFavoriteCharacter(characterId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchCharacters(searchText: string): Promise<CharacterSearchResult>;
    setAnnouncements(newAnnouncements: string): Promise<void>;
    setApk(file: ExternalBlob): Promise<void>;
    setChangelog(newChangelog: string): Promise<void>;
    setDownloadLinks(apk: string, ipa: string): Promise<void>;
    setIpa(file: ExternalBlob): Promise<void>;
    setPdf(file: ExternalBlob): Promise<void>;
    setZip(file: ExternalBlob): Promise<void>;
    submitRating(rating: bigint): Promise<{
        count: bigint;
        average: number;
        previousRating?: bigint;
    }>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateUserSettings(showSensitiveContent: boolean, notificationsEnabled: boolean): Promise<void>;
    upsertPlaybackPosition(animeId: string, episodeId: string, seconds: bigint): Promise<void>;
}

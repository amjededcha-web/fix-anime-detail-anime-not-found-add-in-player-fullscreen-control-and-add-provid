// Video playback utilities for classifying and handling different URL types

export type VideoUrlType = "direct" | "embed" | "external";

export interface VideoPlaybackInfo {
  type: VideoUrlType;
  canPlayInApp: boolean;
  embedUrl?: string;
  requiresIframe: boolean;
  isHls?: boolean;
  isMp4?: boolean;
}

/**
 * Detect if a URL is an HLS stream (.m3u8)
 */
export function isHlsUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname.toLowerCase();
    return (
      pathname.endsWith(".m3u8") ||
      pathname.includes(".m3u8?") ||
      url.toLowerCase().includes("/hls/")
    );
  } catch {
    return false;
  }
}

/**
 * Detect if a URL is a direct MP4 file
 */
export function isMp4Url(url: string): boolean {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname.toLowerCase();
    return (
      pathname.endsWith(".mp4") ||
      pathname.includes(".mp4?") ||
      url.toLowerCase().includes(".mp4")
    );
  } catch {
    return false;
  }
}

/**
 * Detect if a URL is a direct media file that can be played in HTML5 <video>
 */
export function isDirectMediaUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname.toLowerCase();

    const videoExtensions = [
      ".mp4",
      ".mkv",
      ".avi",
      ".mov",
      ".webm",
      ".flv",
      ".m4v",
      ".mp3",
      ".ogg",
      ".m3u8",
    ];
    const hasExt = videoExtensions.some((ext) => pathname.includes(ext));
    // Also check for server.sanime.net pattern
    if (urlObj.hostname.includes("sanime.net")) return true;
    return hasExt;
  } catch {
    return false;
  }
}

/**
 * Detect if a URL is a mega.nz embed link
 */
export function isMegaEmbedUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return (
      urlObj.hostname.includes("mega.nz") && urlObj.pathname.includes("/embed/")
    );
  } catch {
    return false;
  }
}

/**
 * Detect if a URL is a YourUpload embed or watch link
 */
export function isYourUploadUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.includes("yourupload.com");
  } catch {
    return false;
  }
}

/**
 * Convert YourUpload watch URL to embed URL
 */
export function convertYourUploadToEmbed(url: string): string {
  try {
    const urlObj = new URL(url);
    if (urlObj.pathname.includes("/embed/")) return url;
    if (urlObj.pathname.includes("/watch/")) {
      const videoId = urlObj.pathname.split("/watch/")[1];
      return `https://www.yourupload.com/embed/${videoId}`;
    }
    return url;
  } catch {
    return url;
  }
}

/**
 * Detect if a URL is an embeddable video (iframe-compatible)
 */
export function isEmbeddableUrl(url: string): boolean {
  return isMegaEmbedUrl(url) || isYourUploadUrl(url);
}

/**
 * Get playback information for a given video URL
 */
export function getVideoPlaybackInfo(url: string): VideoPlaybackInfo {
  if (!url) {
    return { type: "external", canPlayInApp: false, requiresIframe: false };
  }

  // HLS streams use hls.js
  if (isHlsUrl(url)) {
    return {
      type: "direct",
      canPlayInApp: true,
      requiresIframe: false,
      isHls: true,
      isMp4: false,
    };
  }

  // Direct media files (MP4, etc.) can be played in HTML5 video element
  if (isDirectMediaUrl(url)) {
    return {
      type: "direct",
      canPlayInApp: true,
      requiresIframe: false,
      isHls: false,
      isMp4: isMp4Url(url),
    };
  }

  // Mega.nz embed links can be played in iframe
  if (isMegaEmbedUrl(url)) {
    return {
      type: "embed",
      canPlayInApp: true,
      embedUrl: url,
      requiresIframe: true,
    };
  }

  // YourUpload URLs (both watch and embed) can be played in iframe
  if (isYourUploadUrl(url)) {
    const embedUrl = convertYourUploadToEmbed(url);
    return {
      type: "embed",
      canPlayInApp: true,
      embedUrl,
      requiresIframe: true,
    };
  }

  // Other URLs should be opened externally
  return {
    type: "external",
    canPlayInApp: false,
    requiresIframe: false,
  };
}

/**
 * Sanitize and prepare embed URL for iframe rendering
 */
export function prepareEmbedUrl(url: string): string {
  return url.trim();
}

// Download utilities — hides source URL from user via Blob fetch

export function isDirectDownloadUrl(url: string): boolean {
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
    ];
    return videoExtensions.some((ext) => pathname.endsWith(ext));
  } catch {
    return false;
  }
}

export function triggerDownload(url: string, filename?: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename || "episode.mp4";
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export function openInNewTab(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

export interface DownloadRecord {
  id: string;
  animeId: string;
  animeName: string;
  episodeNumber: number;
  episodeTitle?: string;
  fileSize?: number;
  downloadDate: number;
}

const DOWNLOADS_KEY = "zenx_downloads";

export function getDownloads(): DownloadRecord[] {
  try {
    const stored = localStorage.getItem(DOWNLOADS_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function saveDownloadRecord(record: DownloadRecord) {
  try {
    const existing = getDownloads();
    const updated = [
      record,
      ...existing.filter((d) => d.id !== record.id),
    ].slice(0, 50);
    localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to save download record:", err);
  }
}

export function deleteDownloadRecord(id: string) {
  try {
    const existing = getDownloads();
    const updated = existing.filter((d) => d.id !== id);
    localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to delete download record:", err);
  }
}

export async function downloadEpisodeBlob(
  url: string,
  filename: string,
  onProgress?: (percent: number) => void,
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(url, {
      referrerPolicy: "no-referrer",
    });
    if (!response.ok) {
      return { success: false, error: `HTTP ${response.status}` };
    }

    const contentLength = response.headers.get("content-length");
    const total = contentLength ? Number.parseInt(contentLength, 10) : 0;

    if (!response.body) {
      triggerDownload(url, filename);
      return { success: true };
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      if (total > 0 && onProgress) {
        onProgress(Math.round((received / total) * 100));
      }
    }

    const blob = new Blob(chunks, { type: "video/mp4" });
    const blobUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);

    return { success: true };
  } catch (err) {
    console.error("Download failed:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "فشل التنزيل",
    };
  }
}

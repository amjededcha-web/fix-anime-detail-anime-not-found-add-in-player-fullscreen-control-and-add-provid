export interface UrlValidationResult {
  isValid: boolean;
  sanitizedUrl: string | null;
  type: "direct" | "embed" | "external" | "invalid";
  error?: string;
}

const EMBED_DOMAINS = [
  "mega.nz",
  "yourupload.com",
  "ok.ru",
  "dailymotion.com",
  "streamtape.com",
  "doodstream.com",
  "mixdrop.co",
  "upstream.to",
  "fembed.com",
  "vidstream.pro",
];

const DIRECT_EXTENSIONS = [".mp4", ".mkv", ".webm", ".m3u8", ".avi", ".mov"];
const DIRECT_DOMAINS = ["sanime.net", "server.sanime.net"];

export function sanitizeVideoUrl(
  url: string | null | undefined,
): UrlValidationResult {
  if (!url || typeof url !== "string") {
    return {
      isValid: false,
      sanitizedUrl: null,
      type: "invalid",
      error: "الرابط غير موجود",
    };
  }

  const trimmed = url.trim();

  if (!trimmed) {
    return {
      isValid: false,
      sanitizedUrl: null,
      type: "invalid",
      error: "الرابط فارغ",
    };
  }

  let sanitized = trimmed;
  if (!sanitized.startsWith("http://") && !sanitized.startsWith("https://")) {
    sanitized = `https://${sanitized}`;
  }

  try {
    const parsed = new URL(sanitized);

    // Check for embed domains
    const isEmbed = EMBED_DOMAINS.some((domain) =>
      parsed.hostname.includes(domain),
    );
    if (isEmbed) {
      return { isValid: true, sanitizedUrl: sanitized, type: "embed" };
    }

    // Check for trusted direct media domains
    const isTrustedDomain = DIRECT_DOMAINS.some((domain) =>
      parsed.hostname.includes(domain),
    );
    if (isTrustedDomain) {
      return { isValid: true, sanitizedUrl: sanitized, type: "direct" };
    }

    // Check for direct media extensions in pathname
    const pathname = parsed.pathname.toLowerCase();
    const isDirect = DIRECT_EXTENSIONS.some((ext) => pathname.includes(ext));
    if (isDirect) {
      return { isValid: true, sanitizedUrl: sanitized, type: "direct" };
    }

    return { isValid: true, sanitizedUrl: sanitized, type: "external" };
  } catch {
    return {
      isValid: false,
      sanitizedUrl: null,
      type: "invalid",
      error: "تنسيق الرابط غير صحيح",
    };
  }
}

export function isValidVideoUrl(url: string | null | undefined): boolean {
  return sanitizeVideoUrl(url).isValid;
}

/**
 * Convert SRT subtitle format to WebVTT format
 */
export function convertSrtToVtt(srtText: string): string {
  // Add WEBVTT header
  let vttText = "WEBVTT\n\n";

  // Replace SRT timestamp format (00:00:00,000) with VTT format (00:00:00.000)
  vttText += srtText.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");

  return vttText;
}

/**
 * Create a blob URL from subtitle text
 */
export function createSubtitleBlobUrl(
  text: string,
  format: "vtt" | "srt" = "vtt",
): string {
  const mimeType = format === "vtt" ? "text/vtt" : "text/plain";
  const blob = new Blob([text], { type: mimeType });
  return URL.createObjectURL(blob);
}

/**
 * Load and convert SRT subtitle from URL to VTT blob URL
 */
export async function loadAndConvertSrt(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    const srtText = await response.text();
    const vttText = convertSrtToVtt(srtText);
    return createSubtitleBlobUrl(vttText, "vtt");
  } catch (error) {
    console.error("Failed to load and convert SRT:", error);
    throw error;
  }
}

/**
 * Parse VTT cues from VTT text
 */
export interface VttCue {
  startTime: number;
  endTime: number;
  text: string;
}

export function parseVttCues(vttText: string): VttCue[] {
  const cues: VttCue[] = [];
  const lines = vttText.split("\n");

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();

    // Skip WEBVTT header and empty lines
    if (line === "" || line.startsWith("WEBVTT") || line.startsWith("NOTE")) {
      i++;
      continue;
    }

    // Check if this is a timestamp line
    if (line.includes("-->")) {
      const [startStr, endStr] = line.split("-->").map((s) => s.trim());
      const startTime = parseTimestamp(startStr);
      const endTime = parseTimestamp(endStr);

      // Collect text lines until empty line
      i++;
      const textLines: string[] = [];
      while (i < lines.length && lines[i].trim() !== "") {
        textLines.push(lines[i]);
        i++;
      }

      cues.push({
        startTime,
        endTime,
        text: textLines.join("\n"),
      });
    }

    i++;
  }

  return cues;
}

/**
 * Parse timestamp string to seconds
 */
function parseTimestamp(timestamp: string): number {
  const parts = timestamp.split(":");
  const hours = Number.parseInt(parts[0], 10);
  const minutes = Number.parseInt(parts[1], 10);
  const secondsParts = parts[2].split(".");
  const seconds = Number.parseInt(secondsParts[0], 10);
  const milliseconds = Number.parseInt(secondsParts[1] || "0", 10);

  return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
}

/**
 * Format seconds to VTT timestamp
 */
function formatTimestamp(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);

  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}.${ms.toString().padStart(3, "0")}`;
}

/**
 * Apply subtitle delay to cues and return new VTT text
 */
export function applySubtitleDelay(
  cues: VttCue[],
  delaySeconds: number,
): string {
  let vttText = "WEBVTT\n\n";

  for (const cue of cues) {
    const newStartTime = Math.max(0, cue.startTime + delaySeconds);
    const newEndTime = Math.max(0, cue.endTime + delaySeconds);

    vttText += `${formatTimestamp(newStartTime)} --> ${formatTimestamp(newEndTime)}\n`;
    vttText += `${cue.text}\n\n`;
  }

  return vttText;
}

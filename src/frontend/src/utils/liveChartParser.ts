import type { SeasonAnime } from "../hooks/useLiveChartSeasons";

/**
 * Parse LiveChart HTML to extract anime information.
 * WARNING: HTML structure may change and break this parser.
 * This is a best-effort implementation with basic safeguards.
 */
export function parseLiveChartHTML(html: string): SeasonAnime[] {
  const animeList: SeasonAnime[] = [];

  try {
    // Create a temporary DOM parser
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    // Try to find anime cards (structure may vary)
    // This is a defensive implementation that tries multiple selectors
    const possibleSelectors = [
      ".anime-card",
      ".chart-item",
      "[data-anime-id]",
      "article",
    ];

    let animeElements: Element[] = [];
    for (const selector of possibleSelectors) {
      animeElements = Array.from(doc.querySelectorAll(selector));
      if (animeElements.length > 0) break;
    }

    // If no elements found, return empty array
    if (animeElements.length === 0) {
      console.warn("No anime elements found in LiveChart HTML");
      return [];
    }

    // Parse each anime element
    for (const element of animeElements.slice(0, 50)) {
      // Limit to 50 items
      try {
        // Try to extract title
        const titleElement = element.querySelector(
          'h3, h2, .title, [class*="title"]',
        );
        const title = titleElement?.textContent?.trim() || "Unknown Title";

        // Try to extract image
        const imgElement = element.querySelector("img");
        const imageUrl =
          imgElement?.src || imgElement?.getAttribute("data-src") || "";

        // Try to extract status
        const statusElement = element.querySelector(
          '.status, [class*="status"]',
        );
        const status = statusElement?.textContent?.trim() || "Unknown";

        // Try to extract episode count
        const episodeElement = element.querySelector(
          '.episodes, [class*="episode"]',
        );
        const episodeText = episodeElement?.textContent?.trim() || "";
        const episodeMatch = episodeText.match(/(\d+)/);
        const episodeCount = episodeMatch
          ? Number.parseInt(episodeMatch[1])
          : undefined;

        // Only add if we have at least a title
        if (title && title !== "Unknown Title") {
          animeList.push({
            title,
            imageUrl,
            episodeCount,
            status,
          });
        }
      } catch (itemError) {
        // Skip this item if parsing fails
        console.warn("Failed to parse anime item:", itemError);
      }
    }

    return animeList;
  } catch (error) {
    console.error("LiveChart HTML parsing error:", error);
    return [];
  }
}

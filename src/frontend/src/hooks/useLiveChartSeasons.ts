import { useQuery } from "@tanstack/react-query";
import { parseLiveChartHTML } from "../utils/liveChartParser";

export interface SeasonAnime {
  title: string;
  imageUrl: string;
  episodeCount?: number;
  status: string;
  animeId?: string;
}

export function useLiveChartSeasons(
  year: number,
  season: string,
  status?: string,
) {
  return useQuery<SeasonAnime[]>({
    queryKey: ["liveChartSeasons", year, season, status],
    queryFn: async () => {
      try {
        // Map season names to LiveChart format
        const seasonMap: Record<string, string> = {
          شتاء: "winter",
          ربيع: "spring",
          صيف: "summer",
          خريف: "fall",
        };

        const englishSeason = seasonMap[season] || season.toLowerCase();
        const url = `https://www.livechart.me/${englishSeason}-${year}/tv`;

        // Fetch HTML with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            "User-Agent": "Mozilla/5.0 (compatible; ZenxAnime/1.0)",
          },
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`Failed to fetch season data: ${response.status}`);
        }

        const html = await response.text();

        // Check response size (max 5MB)
        if (html.length > 5 * 1024 * 1024) {
          throw new Error("Response too large");
        }

        const animeList = parseLiveChartHTML(html);

        // Filter by status if provided
        if (status && status !== "all") {
          return animeList.filter((anime) => {
            if (status === "ongoing") {
              return (
                anime.status.toLowerCase().includes("airing") ||
                anime.status.toLowerCase().includes("ongoing")
              );
            }
            if (status === "completed") {
              return (
                anime.status.toLowerCase().includes("finished") ||
                anime.status.toLowerCase().includes("completed")
              );
            }
            return true;
          });
        }

        return animeList;
      } catch (error) {
        console.error("LiveChart fetch error:", error);
        // Return empty array on error instead of throwing
        return [];
      }
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
    retry: 1,
  });
}

import { useQuery } from "@tanstack/react-query";
import { useOnlineStatus } from "./useOnlineStatus";

export interface NewsItem {
  title: string;
  summary?: string;
  link?: string;
  image?: string;
  source: string;
  pubDate?: string;
}

// Using a public anime news RSS feed
const ANIME_NEWS_RSS_URL = "https://www.animenewsnetwork.com/all/rss.xml";

async function parseRSSFeed(xmlText: string): Promise<NewsItem[]> {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, "text/xml");

  const items = xmlDoc.querySelectorAll("item");
  const newsItems: NewsItem[] = [];

  items.forEach((item, index) => {
    if (index >= 20) return; // Limit to 20 items

    const title = item.querySelector("title")?.textContent || "";
    const link = item.querySelector("link")?.textContent || "";
    const description = item.querySelector("description")?.textContent || "";
    const pubDate = item.querySelector("pubDate")?.textContent || "";

    // Extract image from description if available
    const imgMatch = description.match(/<img[^>]+src="([^">]+)"/);
    const image = imgMatch ? imgMatch[1] : undefined;

    // Clean description from HTML tags for summary
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = description;
    const summary = tempDiv.textContent?.slice(0, 200) || "";

    newsItems.push({
      title,
      summary: summary || undefined,
      link: link || undefined,
      image,
      source: "Anime News Network",
      pubDate: pubDate || undefined,
    });
  });

  return newsItems;
}

export function useAnimeNews() {
  const { isOnline } = useOnlineStatus();

  return useQuery<NewsItem[]>({
    queryKey: ["animeNews"],
    queryFn: async () => {
      try {
        // Use a CORS proxy to fetch the RSS feed
        const proxyUrl = "https://api.allorigins.win/raw?url=";
        const response = await fetch(
          proxyUrl + encodeURIComponent(ANIME_NEWS_RSS_URL),
        );

        if (!response.ok) {
          throw new Error("Failed to fetch anime news");
        }

        const xmlText = await response.text();
        return parseRSSFeed(xmlText);
      } catch (error) {
        console.error("Error fetching anime news:", error);
        // Return fallback mock data for demo purposes
        return [
          {
            title: "أخبار الأنمي قريباً",
            summary:
              "نعمل على جلب آخر أخبار الأنمي من مصادر موثوقة. ابق على اطلاع!",
            source: "One Anime Arabia",
          },
        ];
      }
    },
    enabled: isOnline,
    staleTime: 1000 * 60 * 15, // 15 minutes
    retry: 2,
  });
}

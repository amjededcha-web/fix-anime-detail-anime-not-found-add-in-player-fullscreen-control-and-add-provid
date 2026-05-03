import { useQuery } from "@tanstack/react-query";

export interface JikanAnimeEntry {
  mal_id: number;
  title: string;
  title_japanese?: string;
  images: {
    jpg: {
      image_url: string;
      small_image_url?: string;
      large_image_url?: string;
    };
    webp?: {
      image_url: string;
    };
  };
  broadcast?: {
    day?: string;
    time?: string;
    timezone?: string;
    string?: string;
  };
  episodes?: number | null;
  score?: number | null;
  studios?: Array<{ mal_id: number; name: string }>;
  genres?: Array<{ mal_id: number; name: string }>;
  synopsis?: string;
  status?: string;
  type?: string;
}

export interface ScheduleDay {
  day: string;
  dayAr: string;
  dayIndex: number;
  entries: JikanAnimeEntry[];
}

const DAYS = [
  { key: "sunday", ar: "الأحد", index: 0 },
  { key: "monday", ar: "الإثنين", index: 1 },
  { key: "tuesday", ar: "الثلاثاء", index: 2 },
  { key: "wednesday", ar: "الأربعاء", index: 3 },
  { key: "thursday", ar: "الخميس", index: 4 },
  { key: "friday", ar: "الجمعة", index: 5 },
  { key: "saturday", ar: "السبت", index: 6 },
];

async function fetchScheduleForDay(day: string): Promise<JikanAnimeEntry[]> {
  const response = await fetch(
    `https://api.jikan.moe/v4/schedules?filter=${day}&limit=25`,
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch schedule for ${day}: ${response.status}`);
  }
  const json = await response.json();
  return json.data || [];
}

export function useWeeklySchedule() {
  return useQuery<ScheduleDay[]>({
    queryKey: ["weeklyScheduleJikan"],
    queryFn: async () => {
      // Fetch all days with a small delay between requests to respect rate limits
      const results: ScheduleDay[] = [];

      for (let i = 0; i < DAYS.length; i++) {
        const { key, ar, index } = DAYS[i];
        try {
          // Small delay between requests to avoid rate limiting (3 req/sec limit)
          if (i > 0) {
            await new Promise((resolve) => setTimeout(resolve, 400));
          }
          const entries = await fetchScheduleForDay(key);
          results.push({ day: key, dayAr: ar, dayIndex: index, entries });
        } catch {
          // If a day fails, push empty entries so the UI still shows the day
          results.push({ day: key, dayAr: ar, dayIndex: index, entries: [] });
        }
      }

      return results;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export { DAYS };

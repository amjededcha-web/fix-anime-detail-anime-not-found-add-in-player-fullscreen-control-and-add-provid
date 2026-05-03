import { useMemo } from "react";
import { type JikanAnimeEntry, useWeeklySchedule } from "./useWeeklySchedule";

export interface UpcomingAnime {
  mal_id: number;
  title: string;
  images: JikanAnimeEntry["images"];
  broadcast?: JikanAnimeEntry["broadcast"];
  episodes?: number | null;
  score?: number | null;
  studios?: JikanAnimeEntry["studios"];
  day: string;
  dayAr: string;
  timeUntilAir: number;
}

export function useUpcoming() {
  const {
    data: scheduleDays = [],
    isLoading,
    isError,
    refetch,
  } = useWeeklySchedule();

  const upcomingList = useMemo((): UpcomingAnime[] => {
    const now = Date.now();
    const todayIndex = new Date().getDay(); // 0=Sunday

    const results: UpcomingAnime[] = [];

    for (const scheduleDay of scheduleDays) {
      // Calculate how many days until this day of the week
      let daysUntil = scheduleDay.dayIndex - todayIndex;
      if (daysUntil < 0) daysUntil += 7;

      for (const entry of scheduleDay.entries) {
        // Estimate air time: days until + broadcast time if available
        const broadcastTime = entry.broadcast?.time;
        let estimatedMs = now + daysUntil * 24 * 60 * 60 * 1000;

        if (broadcastTime) {
          const [hours, minutes] = broadcastTime.split(":").map(Number);
          if (!Number.isNaN(hours) && !Number.isNaN(minutes)) {
            const airDate = new Date();
            airDate.setDate(airDate.getDate() + daysUntil);
            airDate.setHours(hours, minutes, 0, 0);
            estimatedMs = airDate.getTime();
          }
        }

        const timeUntilAir = estimatedMs - now;

        results.push({
          mal_id: entry.mal_id,
          title: entry.title,
          images: entry.images,
          broadcast: entry.broadcast,
          episodes: entry.episodes,
          score: entry.score,
          studios: entry.studios,
          day: scheduleDay.day,
          dayAr: scheduleDay.dayAr,
          timeUntilAir,
        });
      }
    }

    return results
      .filter((e) => e.timeUntilAir >= 0)
      .sort((a, b) => a.timeUntilAir - b.timeUntilAir)
      .slice(0, 20);
  }, [scheduleDays]);

  return {
    data: upcomingList,
    isLoading,
    isError,
    refetch,
  };
}

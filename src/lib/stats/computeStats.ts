import { format } from "date-fns";
import {
  ComputedStats,
  ParsedData,
  DailyCount,
  HourlyCount,
  MonthlyCount,
  YearlyCount,
  ChannelStat,
} from "../types";

export function computeStats(data: ParsedData): ComputedStats {
  const { watchHistory, musicLibrary, playlists, subscriptions } = data;

  const validEvents = watchHistory.filter(
    (e) => e.watchedAt && !isNaN(e.watchedAt.getTime()) && e.watchedAt.getFullYear() > 2000
  );

  validEvents.sort((a, b) => a.watchedAt.getTime() - b.watchedAt.getTime());

  const firstWatched = validEvents[0]?.watchedAt;
  const lastWatched = validEvents[validEvents.length - 1]?.watchedAt;

  const uniqueVideos = new Set(validEvents.map((e) => e.videoId).filter(Boolean)).size;
  const uniqueChannels = new Set(validEvents.map((e) => e.channelUrl).filter(Boolean)).size;

  // Daily counts
  const dailyMap = new Map<string, number>();
  for (const e of validEvents) {
    const key = format(e.watchedAt, "yyyy-MM-dd");
    dailyMap.set(key, (dailyMap.get(key) || 0) + 1);
  }
  const dailyCounts: DailyCount[] = Array.from(dailyMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Monthly counts
  const monthlyMap = new Map<string, number>();
  for (const e of validEvents) {
    const key = format(e.watchedAt, "yyyy-MM");
    monthlyMap.set(key, (monthlyMap.get(key) || 0) + 1);
  }
  const monthlyCounts: MonthlyCount[] = Array.from(monthlyMap.entries())
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => a.month.localeCompare(b.month));

  // Yearly counts
  const yearlyMap = new Map<number, number>();
  for (const e of validEvents) {
    const y = e.watchedAt.getFullYear();
    yearlyMap.set(y, (yearlyMap.get(y) || 0) + 1);
  }
  const yearlyCounts: YearlyCount[] = Array.from(yearlyMap.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => a.year - b.year);

  // Hourly distribution
  const hourMap = new Map<number, number>();
  for (let h = 0; h < 24; h++) hourMap.set(h, 0);
  for (const e of validEvents) {
    const h = e.watchedAt.getHours();
    hourMap.set(h, (hourMap.get(h) || 0) + 1);
  }
  const hourlyDistribution: HourlyCount[] = Array.from(hourMap.entries())
    .map(([hour, count]) => ({ hour, count }))
    .sort((a, b) => a.hour - b.hour);

  // Top channels
  const channelMap = new Map<string, { count: number; url?: string }>();
  for (const e of validEvents) {
    if (!e.channelName) continue;
    const existing = channelMap.get(e.channelName) || { count: 0, url: e.channelUrl };
    channelMap.set(e.channelName, { count: existing.count + 1, url: e.channelUrl });
  }
  const topChannels: ChannelStat[] = Array.from(channelMap.entries())
    .map(([channelName, { count, url }]) => ({ channelName, channelUrl: url, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // Watch streaks
  const daySet = new Set(dailyCounts.map((d) => d.date));
  const sortedDays = Array.from(daySet).sort();
  let longestStreak = 0;
  let currentStreak = 0;
  let streak = 1;

  for (let i = 1; i < sortedDays.length; i++) {
    const prev = new Date(sortedDays[i - 1]);
    const curr = new Date(sortedDays[i]);
    const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
    if (diff === 1) {
      streak++;
    } else {
      longestStreak = Math.max(longestStreak, streak);
      streak = 1;
    }
  }
  longestStreak = Math.max(longestStreak, streak);

  // Current streak (from today backwards)
  const today = format(new Date(), "yyyy-MM-dd");
  let cs = 0;
  let checkDate = new Date();
  while (true) {
    const key = format(checkDate, "yyyy-MM-dd");
    if (key > today) { checkDate = new Date(checkDate.getTime() - 86400000); continue; }
    if (daySet.has(key)) {
      cs++;
      checkDate = new Date(checkDate.getTime() - 86400000);
    } else {
      break;
    }
  }
  currentStreak = cs;

  return {
    totalWatched: validEvents.length,
    uniqueVideos,
    uniqueChannels,
    totalPlaylists: playlists.length,
    totalSubscriptions: subscriptions.length,
    totalMusicTracks: musicLibrary.length,
    dailyCounts,
    monthlyCounts,
    yearlyCounts,
    hourlyDistribution,
    topChannels,
    firstWatched,
    lastWatched,
    watchStreaks: { longest: longestStreak, current: currentStreak },
  };
}

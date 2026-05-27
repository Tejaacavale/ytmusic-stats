import { format, subDays } from "date-fns";
import {
  ComputedStats,
  ParsedData,
  DailyCount,
  HourlyCount,
  MonthlyCount,
  YearlyCount,
  ChannelStat,
  VideoStat,
  WeekdayCount,
  ArtistStat,
  AlbumStat,
} from "../types";

export function computeStats(data: ParsedData): ComputedStats {
  const { watchHistory, musicLibrary, playlists, subscriptions } = data;

  const now = new Date();
  const validEvents = watchHistory.filter(
    (e) => e.watchedAt && !isNaN(e.watchedAt.getTime()) &&
           e.watchedAt.getFullYear() > 2000 && e.watchedAt <= now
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

  // Top re-watched videos
  const videoMap = new Map<string, { title: string; titleUrl?: string; channelName?: string; count: number }>();
  for (const e of validEvents) {
    const key = e.videoId ?? e.title;
    const ex = videoMap.get(key) ?? { title: e.title, titleUrl: e.titleUrl, channelName: e.channelName, count: 0 };
    videoMap.set(key, { ...ex, count: ex.count + 1 });
  }
  const topVideos: VideoStat[] = Array.from(videoMap.entries())
    .map(([videoId, v]) => ({ videoId: v.title === videoId ? undefined : videoId, ...v }))
    .filter((v) => v.count > 1)
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // Weekday distribution (0=Sun … 6=Sat)
  const weekdayMap = new Map<number, number>();
  for (let d = 0; d < 7; d++) weekdayMap.set(d, 0);
  for (const e of validEvents) {
    const d = e.watchedAt.getDay();
    weekdayMap.set(d, (weekdayMap.get(d) ?? 0) + 1);
  }
  const weekdayDistribution: WeekdayCount[] = Array.from(weekdayMap.entries())
    .map(([weekday, count]) => ({ weekday, count }))
    .sort((a, b) => a.weekday - b.weekday);

  // Top artists from music library
  const artistMap = new Map<string, number>();
  for (const t of musicLibrary) {
    if (!t.artist) continue;
    artistMap.set(t.artist, (artistMap.get(t.artist) ?? 0) + 1);
  }
  const topArtists: ArtistStat[] = Array.from(artistMap.entries())
    .map(([artist, count]) => ({ artist, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // Top albums from music library
  const albumMap = new Map<string, { artist?: string; count: number }>();
  for (const t of musicLibrary) {
    if (!t.album) continue;
    const ex = albumMap.get(t.album) ?? { artist: t.artist, count: 0 };
    albumMap.set(t.album, { ...ex, count: ex.count + 1 });
  }
  const topAlbums: AlbumStat[] = Array.from(albumMap.entries())
    .map(([album, { artist, count }]) => ({ album, artist, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // Watch streaks
  const daySet = new Set(dailyCounts.map((d) => d.date));
  const sortedDays = Array.from(daySet).sort();
  let longestStreak = 0;
  let currentStreak = 0;
  let streak = sortedDays.length > 0 ? 1 : 0;

  for (let i = 1; i < sortedDays.length; i++) {
    const prev = new Date(sortedDays[i - 1]);
    const curr = new Date(sortedDays[i]);
    const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
    if (Math.round(diff) === 1) {
      streak++;
    } else {
      longestStreak = Math.max(longestStreak, streak);
      streak = 1;
    }
  }
  longestStreak = Math.max(longestStreak, streak);

  // Current streak (from today backwards) — use subDays to avoid DST skew
  let cs = 0;
  let checkDate = new Date();
  while (true) {
    const key = format(checkDate, "yyyy-MM-dd");
    if (daySet.has(key)) {
      cs++;
      checkDate = subDays(checkDate, 1);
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
    weekdayDistribution,
    topChannels,
    topVideos,
    topArtists,
    topAlbums,
    firstWatched,
    lastWatched,
    watchStreaks: { longest: longestStreak, current: currentStreak },
  };
}

export interface WatchEvent {
  title: string;
  titleUrl?: string;
  videoId?: string;
  channelName?: string;
  channelUrl?: string;
  watchedAt: Date;
  activityControls?: string[];
}

export interface MusicTrack {
  title: string;
  artist?: string;
  album?: string;
  addedAt?: Date;
}

export interface Playlist {
  title: string;
  description?: string;
  visibility?: string;
  trackCount: number;
  tracks: PlaylistTrack[];
}

export interface PlaylistTrack {
  videoId?: string;
  title?: string;
  addedAt?: Date;
}

export interface Subscription {
  channelId: string;
  channelUrl: string;
  channelTitle: string;
}

export interface VideoEnrichment {
  videoId: string;
  title?: string;
  channelTitle?: string;
  channelId?: string;
  viewCount?: number;
  likeCount?: number;
  duration?: string; // ISO 8601
  durationSeconds?: number;
  publishedAt?: string;
  thumbnailUrl?: string;
  categoryId?: string;
  tags?: string[];
}

export interface ParsedData {
  watchHistory: WatchEvent[];
  musicLibrary: MusicTrack[];
  playlists: Playlist[];
  subscriptions: Subscription[];
}

export interface DailyCount {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface HourlyCount {
  hour: number; // 0–23
  count: number;
}

export interface ChannelStat {
  channelName: string;
  channelUrl?: string;
  count: number;
}

export interface YearlyCount {
  year: number;
  count: number;
}

export interface MonthlyCount {
  month: string; // YYYY-MM
  count: number;
}

export interface VideoStat {
  videoId?: string;
  title: string;
  titleUrl?: string;
  channelName?: string;
  count: number;
}

export interface WeekdayCount {
  weekday: number; // 0=Sun … 6=Sat
  count: number;
}

export interface ArtistStat {
  artist: string;
  count: number;
}

export interface AlbumStat {
  album: string;
  artist?: string;
  count: number;
}

export interface ComputedStats {
  totalWatched: number;
  uniqueVideos: number;
  uniqueChannels: number;
  totalPlaylists: number;
  totalSubscriptions: number;
  totalMusicTracks: number;

  dailyCounts: DailyCount[];
  monthlyCounts: MonthlyCount[];
  yearlyCounts: YearlyCount[];
  hourlyDistribution: HourlyCount[];
  weekdayDistribution: WeekdayCount[];

  topChannels: ChannelStat[];
  topVideos: VideoStat[];
  topArtists: ArtistStat[];
  topAlbums: AlbumStat[];

  firstWatched?: Date;
  lastWatched?: Date;

  watchStreaks: { longest: number; current: number };
}

export interface AppData {
  parsed: ParsedData;
  stats: ComputedStats;
  enrichments: Record<string, VideoEnrichment>;
}

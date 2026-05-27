"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { useDataStore } from "@/store/useDataStore";
import { StatCard } from "@/components/dashboard/StatCard";
import { WatchOverTimeChart } from "@/components/dashboard/WatchOverTimeChart";
import { HourlyHeatmap } from "@/components/dashboard/HourlyHeatmap";
import { TopChannelsChart } from "@/components/dashboard/TopChannelsChart";
import { YearlyBarChart } from "@/components/dashboard/YearlyBarChart";
import { WeekdayBarChart } from "@/components/dashboard/WeekdayBarChart";
import { TopVideosTable } from "@/components/dashboard/TopVideosTable";
import { ActivityCalendar } from "@/components/dashboard/ActivityCalendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { WEEKDAY_NAMES, hourLabel } from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const { data, reset } = useDataStore();
  const [showAllSubs, setShowAllSubs] = useState(false);

  useEffect(() => {
    if (!data) router.replace("/");
  }, [data, router]);

  if (!data) return null;

  const { stats, parsed } = data;

  const peakMonth = stats.monthlyCounts.reduce(
    (best, cur) => (cur.count > best.count ? cur : best),
    stats.monthlyCounts[0] ?? { month: "—", count: 0 }
  );
  const peakHour = stats.hourlyDistribution.reduce(
    (best, cur) => (cur.count > best.count ? cur : best),
    stats.hourlyDistribution[0] ?? { hour: 0, count: 0 }
  );
  const peakWeekday = stats.weekdayDistribution.reduce(
    (best, cur) => (cur.count > best.count ? cur : best),
    stats.weekdayDistribution[0] ?? { weekday: 0, count: 0 }
  );

  const sortedSubs = parsed.subscriptions.slice().sort((a, b) =>
    a.channelTitle.localeCompare(b.channelTitle)
  );
  const visibleSubs = showAllSubs ? sortedSubs : sortedSubs.slice(0, 48);

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="border-b sticky top-0 bg-background/80 backdrop-blur z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="font-bold text-lg tracking-tight">
            <span className="text-red-500">YT</span> Stats
          </h1>
          <Button variant="ghost" size="sm" onClick={() => { reset(); router.push("/"); }}>
            Upload new
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard title="Videos watched" value={stats.totalWatched} />
          <StatCard title="Unique videos" value={stats.uniqueVideos} />
          <StatCard title="Channels" value={stats.uniqueChannels} />
          <StatCard title="Subscriptions" value={stats.totalSubscriptions} />
          <StatCard title="Playlists" value={stats.totalPlaylists} />
          <StatCard title="Music tracks" value={stats.totalMusicTracks} />
        </div>

        {/* Highlights row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.firstWatched && (
            <div className="rounded-xl border bg-card px-4 py-3">
              <p className="text-xs text-muted-foreground">Watching since</p>
              <p className="font-semibold mt-0.5">{format(stats.firstWatched, "MMM yyyy")}</p>
            </div>
          )}
          <div className="rounded-xl border bg-card px-4 py-3">
            <p className="text-xs text-muted-foreground">Longest streak</p>
            <p className="font-semibold mt-0.5">{stats.watchStreaks.longest} days</p>
          </div>
          <div className="rounded-xl border bg-card px-4 py-3">
            <p className="text-xs text-muted-foreground">Peak month</p>
            <p className="font-semibold mt-0.5">{peakMonth.month}</p>
          </div>
          <div className="rounded-xl border bg-card px-4 py-3">
            <p className="text-xs text-muted-foreground">Most active</p>
            <p className="font-semibold mt-0.5">{hourLabel(peakHour.hour)} · {WEEKDAY_NAMES[peakWeekday.weekday]}</p>
          </div>
        </div>

        {/* Activity calendar */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Activity Calendar</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityCalendar data={stats.dailyCounts} />
          </CardContent>
        </Card>

        {/* Charts */}
        <Tabs defaultValue="timeline">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="yearly">By Year</TabsTrigger>
            <TabsTrigger value="weekday">By Weekday</TabsTrigger>
            <TabsTrigger value="hours">By Hour</TabsTrigger>
            <TabsTrigger value="channels">Top Channels</TabsTrigger>
            <TabsTrigger value="videos">Top Videos</TabsTrigger>
          </TabsList>

          <TabsContent value="timeline" className="mt-4">
            <Card>
              <CardContent className="pt-6">
                <WatchOverTimeChart data={stats.monthlyCounts} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="yearly" className="mt-4">
            <Card>
              <CardContent className="pt-6">
                <YearlyBarChart data={stats.yearlyCounts} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="weekday" className="mt-4">
            <Card>
              <CardContent className="pt-6">
                <WeekdayBarChart data={stats.weekdayDistribution} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="hours" className="mt-4">
            <Card>
              <CardContent className="pt-6">
                <HourlyHeatmap data={stats.hourlyDistribution} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="channels" className="mt-4">
            <Card>
              <CardContent className="pt-6">
                <TopChannelsChart data={stats.topChannels} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="videos" className="mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Most Re-watched</CardTitle>
              </CardHeader>
              <CardContent>
                <TopVideosTable data={stats.topVideos} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Music library */}
        {(stats.topArtists.length > 0 || stats.topAlbums.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {stats.topArtists.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Top Artists in Library</CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-1.5">
                    {stats.topArtists.map((a, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm">
                        <span className="w-5 text-right text-muted-foreground text-xs shrink-0">{i + 1}</span>
                        <span className="flex-1 truncate">{a.artist}</span>
                        <span className="shrink-0 tabular-nums text-xs text-muted-foreground">{a.count}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            )}
            {stats.topAlbums.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Top Albums in Library</CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-1.5">
                    {stats.topAlbums.map((a, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm">
                        <span className="w-5 text-right text-muted-foreground text-xs shrink-0">{i + 1}</span>
                        <div className="flex-1 min-w-0">
                          <span className="truncate block">{a.album}</span>
                          {a.artist && <span className="text-xs text-muted-foreground">{a.artist}</span>}
                        </div>
                        <span className="shrink-0 tabular-nums text-xs text-muted-foreground">{a.count}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Playlists */}
        {parsed.playlists.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Playlists ({parsed.playlists.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {parsed.playlists.map((pl, i) => (
                  <div key={i} className="rounded-lg border bg-muted/30 px-3 py-2.5">
                    <p className="font-medium text-sm truncate">{pl.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{pl.trackCount} tracks</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Subscriptions */}
        {parsed.subscriptions.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Subscriptions ({parsed.subscriptions.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {visibleSubs.map((s, i) => (
                  <a
                    key={i}
                    href={s.channelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "inherit" }}
                    className="inline-block text-sm px-3 py-1 rounded-full bg-muted hover:bg-red-50 hover:text-red-600 border border-transparent hover:border-red-100 transition-colors"
                  >
                    {s.channelTitle}
                  </a>
                ))}
              </div>
              {parsed.subscriptions.length > 48 && (
                <button
                  onClick={() => setShowAllSubs((v) => !v)}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showAllSubs
                    ? "Show less"
                    : `Show all ${parsed.subscriptions.length} channels`}
                </button>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

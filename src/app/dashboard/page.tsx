"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { useDataStore } from "@/store/useDataStore";
import { StatCard } from "@/components/dashboard/StatCard";
import { WatchOverTimeChart } from "@/components/dashboard/WatchOverTimeChart";
import { HourlyHeatmap } from "@/components/dashboard/HourlyHeatmap";
import { TopChannelsChart } from "@/components/dashboard/TopChannelsChart";
import { YearlyBarChart } from "@/components/dashboard/YearlyBarChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const router = useRouter();
  const { data, reset } = useDataStore();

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

  function hourLabel(h: number) {
    if (h === 0) return "12am";
    if (h === 12) return "12pm";
    return h < 12 ? `${h}am` : `${h - 12}pm`;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="border-b sticky top-0 bg-background/80 backdrop-blur z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="font-bold text-lg">
            <span className="text-red-500">YT</span> Stats
          </h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { reset(); router.push("/"); }}
          >
            Upload new
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Overview badges */}
        <div className="flex flex-wrap gap-2">
          {stats.firstWatched && (
            <Badge variant="outline">
              Since {format(stats.firstWatched, "MMM yyyy")}
            </Badge>
          )}
          <Badge variant="outline">
            Longest streak: {stats.watchStreaks.longest} days
          </Badge>
          <Badge variant="outline">
            Current streak: {stats.watchStreaks.current} days
          </Badge>
          <Badge variant="outline">Peak: {peakMonth.month}</Badge>
          <Badge variant="outline">Most active: {hourLabel(peakHour.hour)}</Badge>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard title="Videos watched" value={stats.totalWatched} />
          <StatCard title="Unique videos" value={stats.uniqueVideos} />
          <StatCard title="Channels" value={stats.uniqueChannels} />
          <StatCard title="Subscriptions" value={stats.totalSubscriptions} />
          <StatCard title="Playlists" value={stats.totalPlaylists} />
          <StatCard title="Music tracks" value={stats.totalMusicTracks} />
        </div>

        {/* Charts */}
        <Tabs defaultValue="timeline">
          <TabsList>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="yearly">By Year</TabsTrigger>
            <TabsTrigger value="hours">By Hour</TabsTrigger>
            <TabsTrigger value="channels">Top Channels</TabsTrigger>
          </TabsList>

          <TabsContent value="timeline" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Watch History Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <WatchOverTimeChart data={stats.monthlyCounts} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="yearly" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Videos per Year</CardTitle>
              </CardHeader>
              <CardContent>
                <YearlyBarChart data={stats.yearlyCounts} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="hours" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Activity by Hour of Day</CardTitle>
              </CardHeader>
              <CardContent>
                <HourlyHeatmap data={stats.hourlyDistribution} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="channels" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Top Channels</CardTitle>
              </CardHeader>
              <CardContent>
                <TopChannelsChart data={stats.topChannels} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Playlists */}
        {parsed.playlists.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Your Playlists ({parsed.playlists.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {parsed.playlists.map((pl, i) => (
                  <div key={i} className="rounded-lg border p-3 text-sm">
                    <p className="font-medium truncate">{pl.title}</p>
                    <p className="text-muted-foreground text-xs mt-1">
                      {pl.trackCount} tracks
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Subscriptions sample */}
        {parsed.subscriptions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">
                Subscriptions ({parsed.subscriptions.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {parsed.subscriptions.slice(0, 60).map((s, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">
                    {s.channelTitle}
                  </Badge>
                ))}
                {parsed.subscriptions.length > 60 && (
                  <Badge variant="outline" className="text-xs">
                    +{parsed.subscriptions.length - 60} more
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

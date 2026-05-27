import { VideoEnrichment } from "./types";

const YT_API_BASE = "https://www.googleapis.com/youtube/v3/videos";
const BATCH_SIZE = 50;

function parseDuration(iso: string): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return (parseInt(m[1] || "0") * 3600) + (parseInt(m[2] || "0") * 60) + parseInt(m[3] || "0");
}

export async function enrichVideos(
  videoIds: string[],
  apiKey: string
): Promise<Record<string, VideoEnrichment>> {
  const result: Record<string, VideoEnrichment> = {};

  for (let i = 0; i < videoIds.length; i += BATCH_SIZE) {
    const batch = videoIds.slice(i, i + BATCH_SIZE);
    const url = new URL(YT_API_BASE);
    url.searchParams.set("key", apiKey);
    url.searchParams.set("id", batch.join(","));
    url.searchParams.set(
      "part",
      "snippet,statistics,contentDetails"
    );

    const res = await fetch(url.toString());
    if (!res.ok) {
      console.error("YouTube API error", res.status, await res.text());
      continue;
    }

    const data = await res.json();
    for (const item of data.items ?? []) {
      const id: string = item.id;
      result[id] = {
        videoId: id,
        title: item.snippet?.title,
        channelTitle: item.snippet?.channelTitle,
        channelId: item.snippet?.channelId,
        publishedAt: item.snippet?.publishedAt,
        thumbnailUrl: item.snippet?.thumbnails?.medium?.url,
        categoryId: item.snippet?.categoryId,
        tags: item.snippet?.tags,
        viewCount: item.statistics?.viewCount
          ? parseInt(item.statistics.viewCount)
          : undefined,
        likeCount: item.statistics?.likeCount
          ? parseInt(item.statistics.likeCount)
          : undefined,
        duration: item.contentDetails?.duration,
        durationSeconds: item.contentDetails?.duration
          ? parseDuration(item.contentDetails.duration)
          : undefined,
      };
    }
  }

  return result;
}

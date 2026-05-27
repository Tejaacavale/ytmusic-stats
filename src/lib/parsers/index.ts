import JSZip from "jszip";
import { ParsedData } from "../types";
import { parseWatchHistory } from "./watchHistory";
import { parseMusicLibrary } from "./musicLibrary";
import { parsePlaylists } from "./playlists";
import { parseSubscriptions } from "./subscriptions";

export async function parseTakeoutZip(buffer: ArrayBuffer): Promise<ParsedData> {
  const zip = await JSZip.loadAsync(buffer);

  let watchHistory = parseWatchHistory("");
  let musicLibrary = parseMusicLibrary("");
  let subscriptions = parseSubscriptions("");
  const playlistFiles: { name: string; content: string }[] = [];

  const tasks = Object.entries(zip.files).map(async ([zipPath, file]) => {
    if (file.dir) return;

    const lower = zipPath.toLowerCase();

    if (lower.includes("watch-history.html")) {
      const html = await file.async("string");
      watchHistory = parseWatchHistory(html);
      return;
    }

    // File is "music library songs.csv" (spaces, not hyphens)
    if (lower.includes("music library songs.csv")) {
      const csv = await file.async("string");
      musicLibrary = parseMusicLibrary(csv);
      return;
    }

    if (lower.includes("subscriptions.csv")) {
      const csv = await file.async("string");
      subscriptions = parseSubscriptions(csv);
      return;
    }

    if (lower.includes("/playlists/") && lower.endsWith(".csv")) {
      const csv = await file.async("string");
      const name = zipPath.split("/").pop() || zipPath;
      playlistFiles.push({ name, content: csv });
      return;
    }
  });

  await Promise.all(tasks);

  const playlists = parsePlaylists(playlistFiles);

  return { watchHistory, musicLibrary, playlists, subscriptions };
}

import Papa from "papaparse";
import { Playlist, PlaylistTrack } from "../types";

interface PlaylistMetaRow {
  "Playlist ID"?: string;
  "Title"?: string;
  "Description"?: string;
  "Visibility"?: string;
}

interface PlaylistItemRow {
  "Video ID"?: string;
  "Playlist Video Creation Timestamp"?: string;
}

export function parsePlaylists(
  files: { name: string; content: string }[]
): Playlist[] {
  const playlists: Playlist[] = [];

  for (const file of files) {
    if (!file.name.endsWith(".csv")) continue;

    const result = Papa.parse<Record<string, string>>(file.content, {
      header: true,
      skipEmptyLines: true,
    });

    if (result.data.length === 0) continue;

    const firstRow = result.data[0];

    // Detect if this is a metadata file or item file
    if ("Title" in firstRow && "Visibility" in firstRow) {
      // metadata row — skip, handled inline
      continue;
    }

    // Items file — derive playlist title from filename
    const title = file.name.replace(/\.csv$/, "").replace(/-/g, " ");
    const tracks: PlaylistTrack[] = result.data.map((row) => ({
      videoId: (row as PlaylistItemRow)["Video ID"],
      addedAt: (row as PlaylistItemRow)["Playlist Video Creation Timestamp"]
        ? new Date((row as PlaylistItemRow)["Playlist Video Creation Timestamp"]!)
        : undefined,
    }));

    playlists.push({ title, trackCount: tracks.length, tracks });
  }

  return playlists;
}

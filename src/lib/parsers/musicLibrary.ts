import Papa from "papaparse";
import { MusicTrack } from "../types";

interface LibraryRow {
  "Title"?: string;
  "Artist"?: string;
  "Album"?: string;
  "Duration (ms)"?: string;
  "Playlist"?: string;
  "Timestamp"?: string;
}

export function parseMusicLibrary(csv: string): MusicTrack[] {
  const result = Papa.parse<LibraryRow>(csv, { header: true, skipEmptyLines: true });
  return result.data.map((row) => ({
    title: row["Title"] || "",
    artist: row["Artist"],
    album: row["Album"],
    addedAt: row["Timestamp"] ? new Date(row["Timestamp"]) : undefined,
  }));
}

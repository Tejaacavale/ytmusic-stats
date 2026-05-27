import * as cheerio from "cheerio";
import { WatchEvent } from "../types";

const VIDEO_ID_RE = /[?&]v=([a-zA-Z0-9_-]{11})/;

// Anchored to end-of-string so patterns in video titles don't match.
// Handles "27 May 2026, 13:57:11 IST" (day-first, 24-hour, timezone suffix).
const DATE_RE = /(\d{1,2}) (\w+) (\d{4}), (\d{1,2}):(\d{2}):(\d{2}) [A-Z]{2,5}\s*$/;

const MONTH: Record<string, number> = {
  January: 0, February: 1, March: 2, April: 3, May: 4, June: 5,
  July: 6, August: 7, September: 8, October: 9, November: 10, December: 11,
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, Jun: 5, Jul: 6,
  Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

export function parseWatchHistory(html: string): WatchEvent[] {
  const $ = cheerio.load(html);
  const events: WatchEvent[] = [];

  $(".content-cell.mdl-cell.mdl-cell--6-col.mdl-typography--body-1").each((_, el) => {
    const cell = $(el);
    const links = cell.find("a");

    let title = "";
    let titleUrl: string | undefined;
    let videoId: string | undefined;
    let channelName: string | undefined;
    let channelUrl: string | undefined;

    links.each((i, link) => {
      const href = $(link).attr("href") || "";
      const text = $(link).text().trim();
      if (i === 0) {
        title = text;
        titleUrl = href;
        const m = href.match(VIDEO_ID_RE);
        if (m) videoId = m[1];
      } else if (i === 1) {
        channelName = text;
        channelUrl = href;
      }
    });

    if (!title) return;

    const rawText = cell.text();
    const m = rawText.match(DATE_RE);
    let watchedAt = new Date(0);
    if (m) {
      const [, day, mon, year, hr, min, sec] = m;
      watchedAt = new Date(
        parseInt(year), MONTH[mon] ?? 0, parseInt(day),
        parseInt(hr), parseInt(min), parseInt(sec)
      );
    }

    events.push({ title, titleUrl, videoId, channelName, channelUrl, watchedAt });
  });

  return events;
}

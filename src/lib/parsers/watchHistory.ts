import * as cheerio from "cheerio";
import { WatchEvent } from "../types";

const VIDEO_ID_RE = /[?&]v=([a-zA-Z0-9_-]{11})/;
const CHANNEL_RE = /youtube\.com\/(channel\/|@)([^"&?\s]+)/;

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

    // Date is the last text node in the cell
    const rawText = cell.text();
    const dateMatch = rawText.match(
      /(\w+ \d+, \d{4},? \d+:\d+:\d+ [AP]M [A-Z]{2,4})/
    );
    let watchedAt = new Date(0);
    if (dateMatch) {
      watchedAt = new Date(dateMatch[1]);
    }

    events.push({ title, titleUrl, videoId, channelName, channelUrl, watchedAt });
  });

  return events;
}

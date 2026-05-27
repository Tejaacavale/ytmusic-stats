import Papa from "papaparse";
import { Subscription } from "../types";

interface SubscriptionRow {
  "Channel ID"?: string;
  "Channel URL"?: string;
  "Channel Title"?: string;
}

export function parseSubscriptions(csv: string): Subscription[] {
  const result = Papa.parse<SubscriptionRow>(csv, {
    header: true,
    skipEmptyLines: true,
  });
  return result.data
    .filter((row) => row["Channel ID"])
    .map((row) => ({
      channelId: row["Channel ID"]!,
      channelUrl: row["Channel URL"] || "",
      channelTitle: row["Channel Title"] || "",
    }));
}

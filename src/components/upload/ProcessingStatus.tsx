"use client";

import { useDataStore } from "@/store/useDataStore";
import { Skeleton } from "@/components/ui/skeleton";

export function ProcessingStatus() {
  const status = useDataStore((s) => s.status);
  const progress = useDataStore((s) => s.progress);
  const error = useDataStore((s) => s.error);

  if (status === "idle" || status === "done") return null;

  if (status === "error") {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
        {error || "An error occurred."}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground animate-pulse">
        {progress || statusLabel(status)}
      </p>
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

function statusLabel(s: string) {
  switch (s) {
    case "uploading": return "Uploading ZIP...";
    case "processing": return "Parsing your Takeout data...";
    case "enriching": return "Fetching video details from YouTube...";
    default: return "Working...";
  }
}

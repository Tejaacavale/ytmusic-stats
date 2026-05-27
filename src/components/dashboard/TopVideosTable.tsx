"use client";

import { VideoStat } from "@/lib/types";

interface Props {
  data: VideoStat[];
}

export function TopVideosTable({ data }: Props) {
  if (data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-6">
        No re-watched videos found.
      </p>
    );
  }

  return (
    <ol className="space-y-1.5">
      {data.map((v, i) => (
        <li key={i} className="flex items-center gap-3 text-sm">
          <span className="w-6 text-right text-muted-foreground text-xs flex-shrink-0">
            {i + 1}
          </span>
          <div className="flex-1 min-w-0">
            {v.titleUrl ? (
              <a
                href={v.titleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate block hover:underline font-medium"
              >
                {v.title}
              </a>
            ) : (
              <span className="truncate block font-medium">{v.title}</span>
            )}
            {v.channelName && (
              <span className="text-xs text-muted-foreground">{v.channelName}</span>
            )}
          </div>
          <span className="flex-shrink-0 text-xs font-medium tabular-nums text-red-500">
            {v.count}×
          </span>
        </li>
      ))}
    </ol>
  );
}

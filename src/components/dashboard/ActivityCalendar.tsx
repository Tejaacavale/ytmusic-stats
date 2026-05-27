"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { DailyCount } from "@/lib/types";
import { WEEKDAY_ABBR, MONTH_ABBR } from "@/lib/utils";

interface Props {
  data: DailyCount[];
}

export function ActivityCalendar({ data }: Props) {
  const years = useMemo(() => {
    const ys = new Set(data.map((d) => d.date.slice(0, 4)));
    return Array.from(ys).sort().reverse();
  }, [data]);

  const [selectedYear, setSelectedYear] = useState(years[0] ?? "");

  const countMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of data) {
      if (d.date.startsWith(selectedYear)) m.set(d.date, d.count);
    }
    return m;
  }, [data, selectedYear]);

  const maxCount = useMemo(() => Math.max(...countMap.values(), 1), [countMap]);

  // Flat list of day strings (or null for padding) starting from Jan 1.
  // Use new Date(year, month, day) to get local midnight — avoids UTC-offset
  // mismatches with the local-time date keys produced by computeStats.
  const cells = useMemo(() => {
    if (!selectedYear) return [];
    const year = parseInt(selectedYear, 10);
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    const result: (string | null)[] = [];
    for (let i = 0; i < start.getDay(); i++) result.push(null); // leading Sunday-padding
    const cur = new Date(start);
    while (cur <= end) {
      result.push(format(cur, "yyyy-MM-dd")); // local-time key, matches computeStats
      cur.setDate(cur.getDate() + 1);
    }
    return result;
  }, [selectedYear]);

  const weeks = useMemo(() => {
    const ws: (string | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) ws.push(cells.slice(i, i + 7));
    return ws;
  }, [cells]);

  // One label per month, positioned at the first week that contains that month
  const monthLabels = useMemo(() => {
    const labels: { col: number; label: string }[] = [];
    let seen = -1;
    weeks.forEach((week, col) => {
      for (const day of week) {
        if (!day) continue;
        const m = parseInt(day.slice(5, 7)) - 1;
        if (m !== seen) {
          labels.push({ col, label: MONTH_ABBR[m] });
          seen = m;
        }
        break;
      }
    });
    return labels;
  }, [weeks]);

  function cellColor(count: number | undefined): string {
    if (!count) return "bg-muted/60";
    const ratio = count / maxCount;
    if (ratio < 0.25) return "bg-red-200 dark:bg-red-900/50";
    if (ratio < 0.5) return "bg-red-400 dark:bg-red-700";
    if (ratio < 0.75) return "bg-red-500 dark:bg-red-500";
    return "bg-red-600 dark:bg-red-400";
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 flex-wrap">
        {years.map((y) => (
          <button
            key={y}
            onClick={() => setSelectedYear(y)}
            className={`text-xs px-2 py-0.5 rounded border transition-colors ${
              y === selectedYear
                ? "bg-red-500 text-white border-red-500"
                : "border-border hover:border-red-400 text-muted-foreground"
            }`}
          >
            {y}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-block min-w-max">
          {/* Month row */}
          <div className="flex gap-[3px] mb-1 ml-7">
            {weeks.map((_, col) => {
              const lbl = monthLabels.find((m) => m.col === col);
              return (
                <div key={col} className="w-3 text-[10px] text-muted-foreground leading-none">
                  {lbl ? lbl.label : ""}
                </div>
              );
            })}
          </div>

          <div className="flex gap-[3px]">
            {/* Day-of-week labels */}
            <div className="flex flex-col gap-[3px] mr-1 w-6">
              {WEEKDAY_ABBR.map((d, i) => (
                <div
                  key={d}
                  className={`h-3 text-[10px] text-muted-foreground flex items-center justify-end pr-0.5 ${
                    i % 2 !== 0 ? "" : "invisible"
                  }`}
                >
                  {d[0]}
                </div>
              ))}
            </div>

            {/* Week columns */}
            {weeks.map((week, col) => (
              <div key={col} className="flex flex-col gap-[3px]">
                {Array.from({ length: 7 }, (_, row) => {
                  const day = week[row] ?? null;
                  const count = day ? (countMap.get(day) ?? 0) : undefined;
                  return (
                    <div
                      key={row}
                      title={day ? `${day}: ${count ?? 0} videos` : undefined}
                      className={`h-3 w-3 rounded-[2px] ${day === null ? "invisible" : cellColor(count)}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
        <span>Less</span>
        {["bg-muted/60", "bg-red-200 dark:bg-red-900/50", "bg-red-400 dark:bg-red-700", "bg-red-500 dark:bg-red-500", "bg-red-600 dark:bg-red-400"].map((cls) => (
          <div key={cls} className={`h-3 w-3 rounded-[2px] ${cls}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

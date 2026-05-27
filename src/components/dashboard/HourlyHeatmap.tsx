"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { HourlyCount } from "@/lib/types";
import { hourLabel } from "@/lib/utils";

interface Props {
  data: HourlyCount[];
}

export function HourlyHeatmap({ data }: Props) {
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis
          dataKey="hour"
          tickFormatter={hourLabel}
          tick={{ fontSize: 9 }}
          interval={2}
        />
        <YAxis tick={{ fontSize: 10 }} />
        <Tooltip
          labelFormatter={(h) => hourLabel(h as number)}
          formatter={(v) => [(v as number).toLocaleString(), "Videos"]}
        />
        <Bar
          dataKey="count"
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          shape={(props: any) => {
            const { x, y, width, height, count } = props as {
              x: number; y: number; width: number; height: number; count: number;
            };
            const opacity = 0.15 + 0.85 * ((count ?? 0) / max);
            return (
              <rect
                x={x}
                y={y}
                width={width}
                height={height}
                fill={`rgba(239,68,68,${opacity})`}
                rx={3}
                ry={3}
              />
            );
          }}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

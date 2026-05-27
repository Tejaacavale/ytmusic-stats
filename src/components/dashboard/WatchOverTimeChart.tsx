"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MonthlyCount } from "@/lib/types";

interface Props {
  data: MonthlyCount[];
}

export function WatchOverTimeChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="watchGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 10 }}
          tickFormatter={(v: string) => v.slice(0, 7)}
          interval="preserveStartEnd"
        />
        <YAxis tick={{ fontSize: 10 }} />
        <Tooltip
          labelFormatter={(l) => String(l)}
          formatter={(v) => [(v as number).toLocaleString(), "Videos"]}
        />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#ef4444"
          strokeWidth={2}
          fill="url(#watchGrad)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

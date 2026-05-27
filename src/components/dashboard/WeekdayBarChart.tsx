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
import { WeekdayCount } from "@/lib/types";
import { WEEKDAY_ABBR } from "@/lib/utils";

interface Props {
  data: WeekdayCount[];
}

export function WeekdayBarChart({ data }: Props) {
  const chartData = data.map((d) => ({ day: WEEKDAY_ABBR[d.weekday], count: d.count }));
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="day" tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} />
        <Tooltip formatter={(v) => [(v as number).toLocaleString(), "Videos"]} />
        <Bar dataKey="count" fill="#ef4444" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

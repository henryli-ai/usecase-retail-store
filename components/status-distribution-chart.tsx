"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { translateCodeLabel } from "@/lib/zh-tw";

export function StatusDistributionChart({
  distribution
}: {
  distribution: Record<string, number>;
}) {
  const data = Object.entries(distribution).map(([status, count]) => ({
    status: translateCodeLabel(status),
    count
  }));

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="status" />
          <YAxis allowDecimals={false} />
          <Tooltip formatter={(value: string | number) => [`${value}`, "數量"]} />
          <Bar dataKey="count" fill="#0f4c81" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

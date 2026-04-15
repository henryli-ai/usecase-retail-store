"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { RegionMetricSeries } from "@/types/domain";

function buildLatencyDataset(series: RegionMetricSeries[]) {
  const rows = new Map<string, Record<string, string | number>>();

  series.forEach((region) => {
    region.measurements
      .filter((measurement) => measurement.measurementType === "LATENCY")
      .forEach((measurement) => {
        const key = new Date(measurement.measuredAt).toISOString().slice(0, 10);
        const row = rows.get(key) ?? { date: key };
        row[region.label] = measurement.value;
        rows.set(key, row);
      });
  });

  return Array.from(rows.values());
}

const palette = ["#0f4c81", "#c77d00", "#1f7a5c", "#b42318"];

export function MeasurementChart({ series }: { series: RegionMetricSeries[] }) {
  const data = buildLatencyDataset(series);

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis unit=" ms" />
          <Tooltip />
          <Legend />
          {series.map((region, index) => (
            <Line
              key={region.regionKey}
              type="monotone"
              dataKey={region.label}
              stroke={palette[index % palette.length]}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

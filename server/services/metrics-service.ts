import { prisma } from "@/lib/prisma";
import { getMockRegionMetricsDataset } from "@/server/runtime/mock-data";
import { isMockDataRuntime } from "@/server/runtime/data-source";
import { regionLabels } from "@/server/services/region-utils";
import { mapMeasurement, mapScore } from "@/server/services/view-mappers";

export async function getRegionMetricsDataset() {
  if (isMockDataRuntime()) {
    return getMockRegionMetricsDataset();
  }

  const measurements = await prisma.measurement.findMany({
    orderBy: [{ regionKey: "asc" }, { measuredAt: "asc" }]
  });
  const scores = await prisma.healthScore.findMany({
    where: { scoreType: "INTERNET_SMOOTHNESS" },
    orderBy: { computedAt: "desc" }
  });

  const grouped = measurements.reduce<Record<string, typeof measurements>>((acc, measurement) => {
    acc[measurement.regionKey] = acc[measurement.regionKey] ?? [];
    acc[measurement.regionKey].push(measurement);
    return acc;
  }, {});

  return Object.entries(grouped)
    .map(([regionKey, regionMeasurements]) => ({
      regionKey,
      label: regionLabels[regionKey] ?? regionKey,
      latestScore: scores.find((score) => score.regionKey === regionKey) ?? null,
      measurements: regionMeasurements.map(mapMeasurement)
    }))
    .map((entry) => ({
      ...entry,
      latestScore: entry.latestScore ? mapScore(entry.latestScore) : null
    }));
}

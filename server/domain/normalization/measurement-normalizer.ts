import type {
  NormalizedMetricSample,
  RawMetricSample
} from "@/server/ingestion/adapters/types";

const measurementTypeMap = {
  latency: "LATENCY",
  packetLoss: "PACKET_LOSS",
  jitter: "JITTER",
  routeChange: "ROUTE_CHANGE",
  availability: "AVAILABILITY"
} as const;

export function calculateDeviationPercent(
  value: number,
  baselineValue?: number
): number | null {
  if (!baselineValue || baselineValue === 0) {
    return null;
  }

  return Number((((value - baselineValue) / baselineValue) * 100).toFixed(2));
}

export function normalizeMetricSample(
  sample: RawMetricSample
): NormalizedMetricSample {
  return {
    regionKey: sample.regionKey,
    targetName: sample.targetName,
    measurementType: measurementTypeMap[sample.kind],
    value: sample.value,
    unit: sample.unit,
    baselineValue: sample.baselineValue ?? null,
    deviationPct: calculateDeviationPercent(sample.value, sample.baselineValue),
    measuredAt: new Date(sample.measuredAt),
    cableSlug: sample.cableSlug ?? null,
    sourceUrl: sample.sourceUrl ?? null,
    sourceLabel: sample.sourceLabel,
    sourceConfidence: sample.sourceConfidence
  };
}

export function normalizeMetricBatch(
  samples: RawMetricSample[]
): NormalizedMetricSample[] {
  return samples.map(normalizeMetricSample);
}

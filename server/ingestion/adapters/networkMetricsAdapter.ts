import {
  normalizeMetricBatch
} from "@/server/domain/normalization/measurement-normalizer";
import type {
  NormalizedMetricSample,
  RawMetricSample
} from "@/server/ingestion/adapters/types";

const BASE_DATE = new Date("2026-04-10T00:00:00.000Z");

const regionProfiles: Array<{
  regionKey: string;
  targetName: string;
  baselineLatency: number;
  baselineJitter: number;
  baselineLoss: number;
  baselineAvailability: number;
}> = [
  {
    regionKey: "tw-jp",
    targetName: "Taiwan -> Japan",
    baselineLatency: 42,
    baselineJitter: 4,
    baselineLoss: 0.1,
    baselineAvailability: 99.95
  },
  {
    regionKey: "tw-sg",
    targetName: "Taiwan -> Singapore",
    baselineLatency: 68,
    baselineJitter: 5,
    baselineLoss: 0.2,
    baselineAvailability: 99.9
  },
  {
    regionKey: "tw-hk",
    targetName: "Taiwan -> Hong Kong",
    baselineLatency: 22,
    baselineJitter: 3,
    baselineLoss: 0.1,
    baselineAvailability: 99.98
  },
  {
    regionKey: "tw-usw",
    targetName: "Taiwan -> US West",
    baselineLatency: 128,
    baselineJitter: 8,
    baselineLoss: 0.15,
    baselineAvailability: 99.85
  }
];

function dayOffset(date: Date) {
  return Math.round(
    (date.getTime() - new Date("2026-03-28T00:00:00.000Z").getTime()) / 86_400_000
  );
}

function buildDaySamples(): RawMetricSample[] {
  const samples: RawMetricSample[] = [];

  for (let day = 13; day >= 0; day -= 1) {
    const date = new Date(BASE_DATE);
    date.setUTCDate(date.getUTCDate() - day);
    const measuredAt = date.toISOString();
    const index = dayOffset(date);

    regionProfiles.forEach((profile) => {
      let latency = profile.baselineLatency + (index % 3) * 1.3;
      let packetLoss = profile.baselineLoss;
      let jitter = profile.baselineJitter + (index % 2) * 0.8;
      let routeChange = 0;
      let availability = profile.baselineAvailability;

      if (profile.regionKey === "tw-hk" && date >= new Date("2026-04-09T00:00:00.000Z")) {
        latency = 34;
        packetLoss = 0.8;
        jitter = 13.5;
        routeChange = 1;
        availability = 99.62;
      }

      if (profile.regionKey === "tw-sg" && date >= new Date("2026-04-08T00:00:00.000Z")) {
        latency = 84;
        packetLoss = 2.6;
        jitter = 14.2;
        routeChange = 1;
        availability = 99.28;
      }

      if (
        profile.regionKey === "tw-jp" &&
        date >= new Date("2026-04-01T00:00:00.000Z") &&
        date < new Date("2026-04-02T12:00:00.000Z")
      ) {
        latency = 55;
        packetLoss = 0.4;
        jitter = 9.5;
        routeChange = 1;
        availability = 99.82;
      }

      if (profile.regionKey === "tw-usw" && date >= new Date("2026-04-09T00:00:00.000Z")) {
        latency = 136;
        packetLoss = 0.35;
        jitter = 10.2;
        availability = 99.7;
      }

      const common = {
        regionKey: profile.regionKey,
        targetName: profile.targetName,
        measuredAt,
        sourceUrl: `https://mock.local/metrics/${profile.regionKey}`,
        sourceLabel: "MOCK Network Metrics Adapter",
        sourceConfidence: "MEDIUM" as const
      };

      samples.push(
        {
          ...common,
          kind: "latency",
          value: Number(latency.toFixed(2)),
          unit: "ms",
          baselineValue: profile.baselineLatency
        },
        {
          ...common,
          kind: "packetLoss",
          value: Number(packetLoss.toFixed(2)),
          unit: "%",
          baselineValue: profile.baselineLoss
        },
        {
          ...common,
          kind: "jitter",
          value: Number(jitter.toFixed(2)),
          unit: "ms",
          baselineValue: profile.baselineJitter
        },
        {
          ...common,
          kind: "routeChange",
          value: routeChange,
          unit: "count",
          baselineValue: 0
        },
        {
          ...common,
          kind: "availability",
          value: Number(availability.toFixed(2)),
          unit: "%",
          baselineValue: profile.baselineAvailability
        }
      );
    });
  }

  return samples;
}

export const networkMetricsAdapter = {
  async fetch(): Promise<RawMetricSample[]> {
    return buildDaySamples();
  },
  async normalize(): Promise<NormalizedMetricSample[]> {
    return normalizeMetricBatch(await this.fetch());
  }
};

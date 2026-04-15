import {
  calculateDeviationPercent,
  normalizeMetricSample
} from "@/server/domain/normalization/measurement-normalizer";

describe("measurement normalization", () => {
  it("calculates deviation percent", () => {
    expect(calculateDeviationPercent(120, 100)).toBe(20);
  });

  it("maps raw samples into measurement records", () => {
    const result = normalizeMetricSample({
      regionKey: "tw-jp",
      targetName: "Taiwan -> Japan",
      kind: "latency",
      value: 52,
      baselineValue: 40,
      unit: "ms",
      measuredAt: "2026-04-10T00:00:00.000Z",
      sourceLabel: "Mock",
      sourceConfidence: "MEDIUM"
    });

    expect(result.measurementType).toBe("LATENCY");
    expect(result.deviationPct).toBe(30);
    expect(result.measuredAt.toISOString()).toBe("2026-04-10T00:00:00.000Z");
  });
});

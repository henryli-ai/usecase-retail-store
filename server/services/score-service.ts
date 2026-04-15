import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { computeCableHealthScore } from "@/server/domain/scoring/cable-health-score";
import { computeInternetSmoothnessScore } from "@/server/domain/scoring/internet-smoothness-score";
import { replaceHealthScores } from "@/server/services/ingestion-service";
import type { JobResult } from "@/server/services/job-runner";

export async function computeAndPersistScores(): Promise<JobResult> {
  const cables = await prisma.cable.findMany({
    include: {
      incidents: {
        where: { status: { in: ["OPEN", "MONITORING"] } }
      }
    }
  });

  const latestMeasurementMap = new Map<
    string,
    Record<string, { value: number; deviationPct: number | null }>
  >();

  const latestMeasurements = await prisma.measurement.findMany({
    orderBy: [{ regionKey: "asc" }, { measuredAt: "desc" }]
  });

  latestMeasurements.forEach((measurement) => {
    const existing = latestMeasurementMap.get(measurement.regionKey) ?? {};
    if (!existing[measurement.measurementType]) {
      existing[measurement.measurementType] = {
        value: measurement.value,
        deviationPct: measurement.deviationPct
      };
      latestMeasurementMap.set(measurement.regionKey, existing);
    }
  });

  const computedAt = new Date("2026-04-10T00:30:00.000Z");
  const scoreRecords: {
    cableId: string | null;
    regionKey: string;
    scoreType: "CABLE_HEALTH" | "INTERNET_SMOOTHNESS";
    score: number;
    band: "GREEN" | "YELLOW" | "RED" | "UNKNOWN";
    explanation: string;
    computedAt: Date;
    factors: Prisma.InputJsonValue;
  }[] = [];

  for (const cable of cables) {
    const result = computeCableHealthScore({
      cableStatus: cable.status,
      incidents: cable.incidents.map((incident) => ({
        title: incident.title,
        severity: incident.severity,
        status:
          incident.status === "MONITORING" ? "MONITORING" : "OPEN",
        incidentType: incident.incidentType,
        startedAt: incident.startedAt,
        sourceConfidence: incident.sourceConfidence
      })),
      computedAt
    });

    scoreRecords.push({
      cableId: cable.id,
      regionKey: cable.slug,
      scoreType: "CABLE_HEALTH",
      score: result.score,
      band: result.band,
      explanation: result.explanation,
      computedAt,
      factors: result.factors as Prisma.InputJsonValue
    });
  }

  for (const [regionKey, metrics] of latestMeasurementMap.entries()) {
    const result = computeInternetSmoothnessScore({
      regionKey,
      latencyDeviationPct: metrics.LATENCY?.deviationPct ?? null,
      packetLossPct: metrics.PACKET_LOSS?.value ?? null,
      jitterMs: metrics.JITTER?.value ?? null,
      routeChangeCount: metrics.ROUTE_CHANGE?.value ?? null,
      availabilityPct: metrics.AVAILABILITY?.value ?? null
    });

    scoreRecords.push({
      cableId: null,
      regionKey,
      scoreType: "INTERNET_SMOOTHNESS",
      score: result.score,
      band: result.band,
      explanation: result.explanation,
      computedAt,
      factors: result.factors as Prisma.InputJsonValue
    });
  }

  const recordsCreated = await replaceHealthScores(scoreRecords);

  return {
    recordsCreated,
    recordsUpdated: 0,
    recordsSkipped: 0,
    metadata: {
      cableScores: scoreRecords.filter((score) => score.scoreType === "CABLE_HEALTH")
        .length,
      regionScores: scoreRecords.filter(
        (score) => score.scoreType === "INTERNET_SMOOTHNESS"
      ).length
    }
  };
}

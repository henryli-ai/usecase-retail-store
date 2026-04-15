import type { CableStatus, Severity } from "@/types/domain";
import { toBand } from "@/server/domain/scoring/bands";

interface ActiveCableIncidentInput {
  title: string;
  severity: Severity;
  status: "OPEN" | "MONITORING";
  incidentType: string;
  startedAt: Date;
  sourceConfidence: "HIGH" | "MEDIUM" | "LOW";
}

export interface CableHealthScoreInput {
  cableStatus: CableStatus;
  incidents: ActiveCableIncidentInput[];
  computedAt?: Date;
}

export function computeCableHealthScore(input: CableHealthScoreInput) {
  let score = 100;
  const reasons: string[] = [];
  const factors: Record<string, unknown> = {
    cableStatus: input.cableStatus,
    penalties: []
  };

  const applyPenalty = (reason: string, penalty: number) => {
    score -= penalty;
    reasons.push(`${reason} (-${penalty})`);
    (factors.penalties as string[]).push(`${reason}:${penalty}`);
  };

  const statusPenaltyMap: Record<CableStatus, number> = {
    ONLINE: 0,
    AFFECTED: 12,
    OUTAGE: 35,
    PLANNED_MAINTENANCE: 5,
    UNKNOWN: 10
  };

  const statusPenalty = statusPenaltyMap[input.cableStatus];
  if (statusPenalty > 0) {
    applyPenalty(`status ${input.cableStatus.toLowerCase()}`, statusPenalty);
  }

  input.incidents.forEach((incident) => {
    if (incident.incidentType === "PLANNED_MAINTENANCE") {
      applyPenalty(`planned maintenance ${incident.title}`, 5);
    } else {
      const severityPenaltyMap: Record<Severity, number> = {
        INFO: 2,
        LOW: 8,
        MEDIUM: 15,
        HIGH: 30,
        CRITICAL: 50
      };

      applyPenalty(
        `${incident.status.toLowerCase()} incident ${incident.title}`,
        severityPenaltyMap[incident.severity]
      );
    }

    const unresolvedHours =
      ((input.computedAt ?? new Date()).getTime() - incident.startedAt.getTime()) /
      3_600_000;

    if (unresolvedHours > 72) {
      applyPenalty(`prolonged unresolved duration for ${incident.title}`, 5);
    }

    if (incident.sourceConfidence === "HIGH") {
      applyPenalty(`high-confidence notice for ${incident.title}`, 3);
    }
  });

  score = Math.max(0, score);

  return {
    score,
    band: toBand(score),
    explanation:
      reasons.length > 0
        ? `Cable condition is impacted by ${reasons.join(", ")}.`
        : "No active cable-condition penalties are currently applied.",
    factors: {
      ...factors,
      activeIncidentCount: input.incidents.length
    }
  };
}

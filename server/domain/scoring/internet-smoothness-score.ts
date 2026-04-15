import { toBand } from "@/server/domain/scoring/bands";

export interface InternetSmoothnessInput {
  regionKey: string;
  latencyDeviationPct: number | null;
  packetLossPct: number | null;
  jitterMs: number | null;
  routeChangeCount: number | null;
  availabilityPct: number | null;
}

export function computeInternetSmoothnessScore(input: InternetSmoothnessInput) {
  let score = 100;
  const reasons: string[] = [];
  const factors: Record<string, unknown> = { ...input, penalties: [] as string[] };

  const applyPenalty = (reason: string, penalty: number) => {
    score -= penalty;
    reasons.push(`${reason} (-${penalty})`);
    (factors.penalties as string[]).push(`${reason}:${penalty}`);
  };

  if ((input.latencyDeviationPct ?? 0) > 30) {
    applyPenalty("latency deviation above 30%", 15);
  } else if ((input.latencyDeviationPct ?? 0) > 15) {
    applyPenalty("latency deviation above 15%", 8);
  }

  if ((input.packetLossPct ?? 0) > 2) {
    applyPenalty("packet loss above 2%", 20);
  } else if ((input.packetLossPct ?? 0) > 0.5) {
    applyPenalty("packet loss above 0.5%", 8);
  }

  if ((input.jitterMs ?? 0) > 12) {
    applyPenalty("jitter above 12ms", 5);
  }

  if ((input.routeChangeCount ?? 0) > 0) {
    applyPenalty("route change detected", 10);
  }

  if ((input.availabilityPct ?? 100) < 99.5) {
    applyPenalty("availability below 99.5%", 20);
  }

  score = Math.max(0, score);

  return {
    score,
    band: toBand(score),
    explanation:
      reasons.length > 0
        ? `Internet smoothness reflects ${reasons.join(", ")} in ${input.regionKey}.`
        : `Internet smoothness is stable for ${input.regionKey}.`,
    factors
  };
}

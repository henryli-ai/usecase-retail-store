import type { ScoreBand } from "@/types/domain";

export function toBand(score: number): ScoreBand {
  if (score >= 80) {
    return "GREEN";
  }

  if (score >= 50) {
    return "YELLOW";
  }

  if (score >= 0) {
    return "RED";
  }

  return "UNKNOWN";
}

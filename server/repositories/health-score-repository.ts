import type { Prisma, ScoreType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function deleteAllHealthScores() {
  return prisma.healthScore.deleteMany();
}

export async function createHealthScore(data: Prisma.HealthScoreUncheckedCreateInput) {
  return prisma.healthScore.create({ data });
}

export async function listLatestScoresByType(scoreType: ScoreType) {
  return prisma.healthScore.findMany({
    where: { scoreType },
    orderBy: { computedAt: "desc" }
  });
}

export async function getLatestScoreForCable(cableId: string, scoreType: ScoreType) {
  return prisma.healthScore.findFirst({
    where: {
      cableId,
      scoreType
    },
    orderBy: { computedAt: "desc" }
  });
}

export async function getLatestScoreForRegion(regionKey: string, scoreType: ScoreType) {
  return prisma.healthScore.findFirst({
    where: {
      regionKey,
      scoreType
    },
    orderBy: { computedAt: "desc" }
  });
}

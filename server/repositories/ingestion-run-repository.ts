import type { IngestionRunStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function startIngestionRun(jobName: string) {
  return prisma.ingestionRun.create({
    data: {
      jobName,
      status: "STARTED"
    }
  });
}

export async function finishIngestionRun(
  id: string,
  input: {
    status: IngestionRunStatus;
    recordsCreated: number;
    recordsUpdated: number;
    recordsSkipped: number;
    errorMessage?: string | null;
    metadata?: Prisma.InputJsonValue;
  }
) {
  return prisma.ingestionRun.update({
    where: { id },
    data: {
      status: input.status,
      finishedAt: new Date(),
      recordsCreated: input.recordsCreated,
      recordsUpdated: input.recordsUpdated,
      recordsSkipped: input.recordsSkipped,
      errorMessage: input.errorMessage ?? null,
      metadata: input.metadata
    }
  });
}

export async function getLatestIngestionRun() {
  return prisma.ingestionRun.findFirst({
    orderBy: { startedAt: "desc" }
  });
}

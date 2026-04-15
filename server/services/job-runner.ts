import type { Prisma } from "@prisma/client";
import {
  finishIngestionRun,
  startIngestionRun
} from "@/server/repositories/ingestion-run-repository";

export interface JobResult {
  recordsCreated: number;
  recordsUpdated: number;
  recordsSkipped: number;
  metadata?: Prisma.InputJsonValue;
}

export async function executeJob(
  jobName: string,
  fn: () => Promise<JobResult>
) {
  const run = await startIngestionRun(jobName);

  try {
    const result = await fn();
    await finishIngestionRun(run.id, {
      status: "SUCCESS",
      recordsCreated: result.recordsCreated,
      recordsUpdated: result.recordsUpdated,
      recordsSkipped: result.recordsSkipped,
      metadata: result.metadata
    });

    return result;
  } catch (error) {
    await finishIngestionRun(run.id, {
      status: "FAILED",
      recordsCreated: 0,
      recordsUpdated: 0,
      recordsSkipped: 0,
      errorMessage: error instanceof Error ? error.message : "Unexpected job error"
    });
    throw error;
  }
}

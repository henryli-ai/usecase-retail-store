import { prisma } from "@/lib/prisma";
import { getLatestIngestionRun } from "@/server/repositories/ingestion-run-repository";
import { getMockHealthStatus } from "@/server/runtime/mock-data";
import { isMockDataRuntime } from "@/server/runtime/data-source";

export async function getHealthStatus() {
  if (isMockDataRuntime()) {
    return getMockHealthStatus();
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    return {
      app: "ok",
      db: "error",
      latestIngestionRun: await getLatestIngestionRun()
    };
  }

  return {
    app: "ok",
    db: "ok",
    latestIngestionRun: await getLatestIngestionRun()
  };
}

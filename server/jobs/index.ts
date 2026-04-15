import { executeJob } from "@/server/services/job-runner";
import {
  ingestCatalog,
  ingestCompanies,
  ingestIncidents,
  ingestMetrics
} from "@/server/services/ingestion-service";
import { computeAndPersistScores } from "@/server/services/score-service";

export async function runCatalogJob() {
  return executeJob("catalog-ingestion", ingestCatalog);
}

export async function runCompanyJob() {
  return executeJob("company-enrichment", ingestCompanies);
}

export async function runIncidentJob() {
  return executeJob("incident-ingestion", ingestIncidents);
}

export async function runMetricsJob() {
  return executeJob("metrics-ingestion", ingestMetrics);
}

export async function runScoreJob() {
  return executeJob("score-computation", computeAndPersistScores);
}

export async function runAllJobs() {
  const companies = await runCompanyJob();
  const catalog = await runCatalogJob();
  const incidents = await runIncidentJob();
  const metrics = await runMetricsJob();
  const scores = await runScoreJob();

  return {
    companies,
    catalog,
    incidents,
    metrics,
    scores
  };
}

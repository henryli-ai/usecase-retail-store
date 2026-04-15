import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { mapCableCompanyRoleFixture } from "@/server/domain/cable-company-role-mapper";
import { cableCatalogAdapter } from "@/server/ingestion/adapters/cableCatalogAdapter";
import { companyEnrichmentAdapter } from "@/server/ingestion/adapters/companyEnrichmentAdapter";
import { modaAdapter } from "@/server/ingestion/adapters/modaAdapter";
import { networkMetricsAdapter } from "@/server/ingestion/adapters/networkMetricsAdapter";
import {
  countTaiwanRelatedCables,
  replaceLandingPoints,
  upsertCable,
  upsertCableCompanyRole
} from "@/server/repositories/cable-repository";
import {
  countListedCompanies,
  upsertCompany
} from "@/server/repositories/company-repository";
import { createHealthScore, deleteAllHealthScores } from "@/server/repositories/health-score-repository";
import {
  createIncident,
  deleteAllIncidents
} from "@/server/repositories/incident-repository";
import {
  createMeasurement,
  deleteAllMeasurements
} from "@/server/repositories/measurement-repository";
import {
  createSourceRecord,
  deleteSourceRecordsByEntityType,
  upsertSourceRecord
} from "@/server/repositories/source-record-repository";
import { stableHash } from "@/server/services/source-utils";
import type { JobResult } from "@/server/services/job-runner";

export async function ingestCompanies(): Promise<JobResult> {
  const companies = await companyEnrichmentAdapter.normalize();
  let recordsCreated = 0;
  let recordsUpdated = 0;

  for (const company of companies) {
    const existing = await prisma.company.findUnique({ where: { slug: company.slug } });
    const saved = await upsertCompany(company);

    if (existing) {
      recordsUpdated += 1;
    } else {
      recordsCreated += 1;
    }

    await upsertSourceRecord("COMPANY", saved.id, `https://mock.local/companies/${company.slug}`, {
      sourceLabel: "MOCK Company Enrichment Adapter",
      sourceType: "MOCK",
      sourceConfidence: "HIGH",
      fetchedAt: new Date("2026-04-10T00:00:00.000Z"),
      lastVerifiedAt: new Date("2026-04-10T00:00:00.000Z"),
      hash: stableHash(JSON.stringify(company)),
      rawExcerpt: `${company.slug}:${company.exchange ?? "n/a"}:${company.ticker ?? "n/a"}`
    });
  }

  return {
    recordsCreated,
    recordsUpdated,
    recordsSkipped: 0,
    metadata: {
      listedCompanies: await countListedCompanies()
    }
  };
}

export async function ingestCatalog(): Promise<JobResult> {
  const catalog = await cableCatalogAdapter.normalize();
  let recordsCreated = 0;
  let recordsUpdated = 0;

  for (const cable of catalog) {
    const existing = await prisma.cable.findUnique({ where: { slug: cable.slug } });
    const savedCable = await upsertCable({
      slug: cable.slug,
      name: cable.name,
      shortName: cable.shortName,
      systemType: cable.systemType,
      status: cable.status,
      taiwanRelated: cable.taiwanRelated,
      description: cable.description,
      notes: cable.notes,
      routeSummary: cable.routeSummary,
      capacityText: cable.capacityText,
      ownerNotes: cable.ownerNotes
    });

    if (existing) {
      recordsUpdated += 1;
    } else {
      recordsCreated += 1;
    }

    await replaceLandingPoints(
      savedCable.id,
      cable.landingPoints.map((landingPoint) => ({
        cableId: savedCable.id,
        ...landingPoint
      }))
    );

    await upsertSourceRecord("CABLE", savedCable.id, `https://mock.local/catalog/cables/${cable.slug}`, {
      sourceLabel: "MOCK Cable Catalog",
      sourceType: "MOCK",
      sourceConfidence: "HIGH",
      fetchedAt: new Date("2026-04-10T00:00:00.000Z"),
      lastVerifiedAt: new Date("2026-04-10T00:00:00.000Z"),
      hash: stableHash(JSON.stringify(cable)),
      rawExcerpt: `${cable.shortName}:${cable.routeSummary ?? ""}`
    });

    for (const relation of cable.companies) {
      const mapped = mapCableCompanyRoleFixture(cable.slug, relation);
      const company = await prisma.company.findUnique({
        where: { slug: mapped.companySlug }
      });

      if (!company) {
        throw new Error(`Missing company for relation: ${mapped.companySlug}`);
      }

      const savedRole = await upsertCableCompanyRole({
        cableId: savedCable.id,
        companyId: company.id,
        role: mapped.role,
        notes: mapped.notes,
        sourceUrl: mapped.sourceUrl,
        sourceLabel: mapped.sourceLabel,
        sourceConfidence: mapped.sourceConfidence,
        lastVerifiedAt: mapped.lastVerifiedAt
      });

      await upsertSourceRecord("CABLE_COMPANY_ROLE", savedRole.id, mapped.sourceUrl, {
        sourceLabel: mapped.sourceLabel,
        sourceType: "MOCK",
        sourceConfidence: mapped.sourceConfidence,
        fetchedAt: mapped.lastVerifiedAt,
        lastVerifiedAt: mapped.lastVerifiedAt,
        hash: stableHash(mapped.sourceRecord.rawExcerpt),
        rawExcerpt: mapped.sourceRecord.rawExcerpt
      });
    }
  }

  return {
    recordsCreated,
    recordsUpdated,
    recordsSkipped: 0,
    metadata: {
      taiwanRelatedCables: await countTaiwanRelatedCables()
    }
  };
}

export async function ingestIncidents(): Promise<JobResult> {
  const incidents = await modaAdapter.normalize();
  const existing = await prisma.incident.findMany({ select: { id: true } });
  await deleteSourceRecordsByEntityType("INCIDENT");
  await deleteAllIncidents();

  let recordsCreated = 0;

  for (const incident of incidents) {
    const cable = incident.cableSlug
      ? await prisma.cable.findUnique({ where: { slug: incident.cableSlug } })
      : null;

    const saved = await createIncident({
      cableId: cable?.id ?? null,
      title: incident.title,
      summary: incident.summary,
      incidentType: incident.incidentType,
      severity: incident.severity,
      status: incident.status,
      startedAt: new Date(incident.startedAt),
      detectedAt: new Date(incident.detectedAt),
      resolvedAt: incident.resolvedAt ? new Date(incident.resolvedAt) : null,
      locationText: incident.locationText,
      sourceUrl: incident.sourceUrl,
      sourceLabel: incident.sourceLabel,
      sourceConfidence: incident.sourceConfidence,
      rawPayload: incident.rawPayload
        ? (incident.rawPayload as Prisma.InputJsonObject)
        : Prisma.JsonNull
    });

    recordsCreated += 1;

    await createSourceRecord({
      entityType: "INCIDENT",
      entityId: saved.id,
      sourceUrl: incident.sourceUrl,
      sourceLabel: incident.sourceLabel,
      sourceType: "MOCK",
      sourceConfidence: incident.sourceConfidence,
      fetchedAt: new Date(incident.detectedAt),
      lastVerifiedAt: new Date(incident.detectedAt),
      hash: stableHash(JSON.stringify(incident.rawPayload ?? incident.summary)),
      rawExcerpt: incident.summary
    });
  }

  return {
    recordsCreated,
    recordsUpdated: 0,
    recordsSkipped: existing.length
  };
}

export async function ingestMetrics(): Promise<JobResult> {
  const measurements = await networkMetricsAdapter.normalize();
  const existing = await prisma.measurement.count();
  await deleteSourceRecordsByEntityType("MEASUREMENT");
  await deleteAllMeasurements();

  let recordsCreated = 0;

  for (const measurement of measurements) {
    const cable = measurement.cableSlug
      ? await prisma.cable.findUnique({ where: { slug: measurement.cableSlug } })
      : null;

    const saved = await createMeasurement({
      cableId: cable?.id ?? null,
      regionKey: measurement.regionKey,
      targetName: measurement.targetName,
      measurementType: measurement.measurementType,
      value: measurement.value,
      unit: measurement.unit,
      baselineValue: measurement.baselineValue,
      deviationPct: measurement.deviationPct,
      measuredAt: measurement.measuredAt,
      sourceUrl: measurement.sourceUrl,
      sourceLabel: measurement.sourceLabel,
      sourceConfidence: measurement.sourceConfidence
    });

    recordsCreated += 1;

    await createSourceRecord({
      entityType: "MEASUREMENT",
      entityId: saved.id,
      sourceUrl: measurement.sourceUrl ?? `https://mock.local/metrics/${measurement.regionKey}`,
      sourceLabel: measurement.sourceLabel,
      sourceType: "MOCK",
      sourceConfidence: measurement.sourceConfidence,
      fetchedAt: measurement.measuredAt,
      lastVerifiedAt: measurement.measuredAt,
      hash: stableHash(
        `${measurement.regionKey}:${measurement.measurementType}:${measurement.value}:${measurement.measuredAt.toISOString()}`
      ),
      rawExcerpt: `${measurement.targetName} ${measurement.measurementType} ${measurement.value}${measurement.unit}`
    });
  }

  return {
    recordsCreated,
    recordsUpdated: 0,
    recordsSkipped: existing
  };
}

export async function replaceHealthScores(
  scores: Parameters<typeof createHealthScore>[0][]
) {
  await deleteSourceRecordsByEntityType("HEALTH_SCORE");
  await deleteAllHealthScores();

  let recordsCreated = 0;

  for (const score of scores) {
    const saved = await createHealthScore(score);
    recordsCreated += 1;

    await createSourceRecord({
      entityType: "HEALTH_SCORE",
      entityId: saved.id,
      sourceUrl: `internal://scoring/${score.scoreType.toLowerCase()}`,
      sourceLabel: "Deterministic Rule Engine",
      sourceType: "INTERNAL_RULE",
      sourceConfidence: "HIGH",
      fetchedAt: score.computedAt,
      lastVerifiedAt: score.computedAt,
      hash: stableHash(JSON.stringify(score.factors)),
      rawExcerpt: score.explanation
    });
  }

  return recordsCreated;
}

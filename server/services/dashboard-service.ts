import type { CableCompanyRole, Company } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getLatestIngestionRun } from "@/server/repositories/ingestion-run-repository";
import { getMockDashboardOverview, getMockDashboardSummary } from "@/server/runtime/mock-data";
import { isMockDataRuntime } from "@/server/runtime/data-source";
import { regionLabels } from "@/server/services/region-utils";
import { mapIncident, mapScore, mapSourceRecord } from "@/server/services/view-mappers";
import type { DashboardSummary } from "@/types/domain";

function buildAssociatedCompanies(roles: Array<CableCompanyRole & { company: Company }>) {
  const grouped = new Map<
    string,
    {
      companyId: string;
      companySlug: string;
      companyName: string;
      roles: string[];
      exchange: string | null;
      ticker: string | null;
    }
  >();

  for (const role of roles) {
    const existing = grouped.get(role.companyId);

    if (existing) {
      if (!existing.roles.includes(role.role)) {
        existing.roles.push(role.role);
      }
      continue;
    }

    grouped.set(role.companyId, {
      companyId: role.companyId,
      companySlug: role.company.slug,
      companyName: role.company.name,
      roles: [role.role],
      exchange: role.company.exchange,
      ticker: role.company.ticker
    });
  }

  return Array.from(grouped.values()).sort((left, right) =>
    left.companyName.localeCompare(right.companyName)
  );
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  if (isMockDataRuntime()) {
    return getMockDashboardSummary();
  }

  const [
    totalTaiwanRelatedCables,
    activeIncidents,
    listedCompaniesCount,
    cableScores,
    smoothnessScores,
    latestRun
  ] = await Promise.all([
    prisma.cable.count({ where: { taiwanRelated: true } }),
    prisma.incident.count({ where: { status: { in: ["OPEN", "MONITORING"] } } }),
    prisma.company.count({ where: { listedStatus: "LISTED" } }),
    prisma.healthScore.findMany({ where: { scoreType: "CABLE_HEALTH" } }),
    prisma.healthScore.findMany({ where: { scoreType: "INTERNET_SMOOTHNESS" } }),
    getLatestIngestionRun()
  ]);

  const avgCableHealth =
    cableScores.length > 0
      ? Math.round(cableScores.reduce((sum, score) => sum + score.score, 0) / cableScores.length)
      : 0;
  const avgInternetSmoothness =
    smoothnessScores.length > 0
      ? Math.round(
          smoothnessScores.reduce((sum, score) => sum + score.score, 0) /
            smoothnessScores.length
        )
      : 0;

  return {
    totalTaiwanRelatedCables,
    activeIncidents,
    listedCompaniesCount,
    avgCableHealth,
    avgInternetSmoothness,
    lastUpdatedAt: latestRun?.finishedAt?.toISOString() ?? null
  };
}

export async function getDashboardOverview() {
  if (isMockDataRuntime()) {
    return getMockDashboardOverview();
  }

  const [summary, cables, activeIncidents, regionScores, recentSources] = await Promise.all([
    getDashboardSummary(),
    prisma.cable.findMany({
      where: { taiwanRelated: true },
      include: {
        landingPoints: { orderBy: { landingOrder: "asc" } },
        companyRoles: {
          include: { company: true },
          orderBy: [{ company: { name: "asc" } }, { role: "asc" }]
        },
        healthScores: {
          where: { scoreType: "CABLE_HEALTH" },
          orderBy: { computedAt: "desc" },
          take: 1
        }
      },
      orderBy: { name: "asc" }
    }),
    prisma.incident.findMany({
      where: { status: { in: ["OPEN", "MONITORING"] } },
      include: { cable: true },
      orderBy: { startedAt: "desc" },
      take: 8
    }),
    prisma.healthScore.findMany({
      where: { scoreType: "INTERNET_SMOOTHNESS" },
      orderBy: { computedAt: "desc" }
    }),
    prisma.sourceRecord.findMany({
      orderBy: { fetchedAt: "desc" },
      take: 10
    })
  ]);

  const cableStatusDistribution = cables.reduce<Record<string, number>>((acc, cable) => {
    acc[cable.status] = (acc[cable.status] ?? 0) + 1;
    return acc;
  }, {});

  return {
    summary,
    cables: cables.map((cable) => ({
      id: cable.id,
      slug: cable.slug,
      name: cable.name,
      shortName: cable.shortName,
      status: cable.status,
      landingPoints: cable.landingPoints,
      associatedCompanies: buildAssociatedCompanies(cable.companyRoles),
      cableHealth: cable.healthScores[0] ? mapScore(cable.healthScores[0]) : null
    })),
    cableStatusDistribution,
    activeIncidents: activeIncidents.map(mapIncident),
    regionScores: regionScores.map((score) => ({
      ...mapScore(score),
      regionLabel: regionLabels[score.regionKey] ?? score.regionKey
    })),
    recentSources: recentSources.map(mapSourceRecord)
  };
}

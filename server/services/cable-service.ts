import { prisma } from "@/lib/prisma";
import { getCableBySlug, listCables } from "@/server/repositories/cable-repository";
import { getMockCableDetail, getMockCableList } from "@/server/runtime/mock-data";
import { isMockDataRuntime } from "@/server/runtime/data-source";
import { countryRegionMap, regionLabels } from "@/server/services/region-utils";
import {
  mapCableCompanyRole,
  mapIncident,
  mapLandingPoint,
  mapMeasurement,
  mapScore,
  mapSourceRecord
} from "@/server/services/view-mappers";
import type { CableDetail, CableListItem, RegionMetricSeries } from "@/types/domain";

type CableListFilters = {
  taiwanRelated?: boolean;
  status?: string;
  company?: string;
  q?: string;
};

export async function getCableList(filters: CableListFilters): Promise<CableListItem[]> {
  if (isMockDataRuntime()) {
    return getMockCableList(filters);
  }

  const cables = await listCables(filters);

  return Promise.all(
    cables.map(async (cable) => {
      const cableHealth = cable.healthScores.find(
        (score) => score.scoreType === "CABLE_HEALTH"
      );

      const relevantRegions = Array.from(
        new Set(
          cable.landingPoints
            .map((point) => countryRegionMap[point.country])
            .filter((value): value is string => Boolean(value))
        )
      );

      const smoothnessScores = await Promise.all(
        relevantRegions.map((regionKey) =>
          prisma.healthScore.findFirst({
            where: {
              regionKey,
              scoreType: "INTERNET_SMOOTHNESS"
            },
            orderBy: { computedAt: "desc" }
          })
        )
      );

      const internetSmoothness = smoothnessScores.find(Boolean) ?? null;

      return {
        id: cable.id,
        slug: cable.slug,
        name: cable.name,
        shortName: cable.shortName,
        status: cable.status,
        systemType: cable.systemType,
        taiwanRelated: cable.taiwanRelated,
        routeSummary: cable.routeSummary,
        companyCount: cable.companyRoles.length,
        landingPointCount: cable.landingPoints.length,
        cableHealth: cableHealth ? mapScore(cableHealth) : null,
        internetSmoothness: internetSmoothness ? mapScore(internetSmoothness) : null
      };
    })
  );
}

async function getMeasurementSeriesForRegions(regionKeys: string[]): Promise<RegionMetricSeries[]> {
  const series = await Promise.all(
    regionKeys.map(async (regionKey) => {
      const [measurements, latestScore] = await Promise.all([
        prisma.measurement.findMany({
          where: { regionKey },
          orderBy: { measuredAt: "asc" }
        }),
        prisma.healthScore.findFirst({
          where: { regionKey, scoreType: "INTERNET_SMOOTHNESS" },
          orderBy: { computedAt: "desc" }
        })
      ]);

      return {
        regionKey,
        label: regionLabels[regionKey] ?? regionKey,
        latestScore: latestScore ? mapScore(latestScore) : null,
        measurements: measurements.map(mapMeasurement)
      };
    })
  );

  return series;
}

export async function getCableDetail(slug: string): Promise<CableDetail | null> {
  if (isMockDataRuntime()) {
    return getMockCableDetail(slug);
  }

  const cable = await getCableBySlug(slug);

  if (!cable) {
    return null;
  }

  const relevantRegionKeys = Array.from(
    new Set(
      cable.landingPoints
        .map((point) => countryRegionMap[point.country])
        .filter((value): value is string => Boolean(value))
    )
  );

  const [measurementSeries, sources] = await Promise.all([
    getMeasurementSeriesForRegions(relevantRegionKeys),
    prisma.sourceRecord.findMany({
      where: {
        entityId: {
          in: [
            cable.id,
            ...cable.companyRoles.map((role) => role.id),
            ...cable.incidents.map((incident) => incident.id),
            ...cable.healthScores.map((score) => score.id)
          ]
        }
      },
      orderBy: { fetchedAt: "desc" }
    })
  ]);

  return {
    id: cable.id,
    slug: cable.slug,
    name: cable.name,
    shortName: cable.shortName,
    status: cable.status,
    systemType: cable.systemType,
    taiwanRelated: cable.taiwanRelated,
    description: cable.description,
    notes: cable.notes,
    routeSummary: cable.routeSummary,
    capacityText: cable.capacityText,
    ownerNotes: cable.ownerNotes,
    landingPoints: cable.landingPoints.map(mapLandingPoint),
    companies: cable.companyRoles.map(mapCableCompanyRole),
    incidents: cable.incidents.map((incident) =>
      mapIncident({ ...incident, cable: { slug: cable.slug, name: cable.name } })
    ),
    scores: cable.healthScores.map(mapScore),
    measurements: measurementSeries,
    sources: sources.map(mapSourceRecord)
  };
}

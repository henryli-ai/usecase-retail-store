import type {
  CableCompanyView,
  CableDetail,
  CableListItem,
  CompanyDetail,
  CompanyListItem,
  CompanyRole,
  DashboardSummary,
  IncidentView,
  RegionMetricSeries,
  ScoreSummary,
  SourceEntityType,
  SourceTrace
} from "@/types/domain";
import { companyRoles } from "@/types/domain";
import { mapCableCompanyRoleFixture } from "@/server/domain/cable-company-role-mapper";
import { computeCableHealthScore } from "@/server/domain/scoring/cable-health-score";
import { computeInternetSmoothnessScore } from "@/server/domain/scoring/internet-smoothness-score";
import { companyEnrichmentAdapter } from "@/server/ingestion/adapters/companyEnrichmentAdapter";
import { cableCatalogAdapter } from "@/server/ingestion/adapters/cableCatalogAdapter";
import { modaAdapter } from "@/server/ingestion/adapters/modaAdapter";
import { networkMetricsAdapter } from "@/server/ingestion/adapters/networkMetricsAdapter";
import { countryRegionMap, regionLabels } from "@/server/services/region-utils";
import { stableHash } from "@/server/services/source-utils";

const FIXTURE_FETCHED_AT = new Date("2026-04-10T00:00:00.000Z");
const SCORES_COMPUTED_AT = new Date("2026-04-10T00:30:00.000Z");

type IngestionRunSummary = {
  id: string;
  jobName: string;
  status: "SUCCESS";
  startedAt: string;
  finishedAt: string;
  recordsCreated: number;
  recordsUpdated: number;
  recordsSkipped: number;
  errorMessage: null;
  metadata: Record<string, number | string>;
};

type MockDataset = {
  summary: DashboardSummary;
  cables: CableDetail[];
  companies: CompanyDetail[];
  incidents: IncidentView[];
  regionMetrics: RegionMetricSeries[];
  sources: SourceTrace[];
  latestIngestionRun: IngestionRunSummary;
};

function createId(prefix: string, ...parts: Array<string | null | undefined>) {
  return `${prefix}_${stableHash(parts.filter(Boolean).join(":")).slice(0, 16)}`;
}

function toIso(value: string | Date | null | undefined) {
  if (!value) {
    return null;
  }

  return new Date(value).toISOString();
}

function compareDateDesc(left: string, right: string) {
  return new Date(right).getTime() - new Date(left).getTime();
}

function toAssociatedCompanies(companies: CableCompanyView[]) {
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

  for (const company of companies) {
    const existing = grouped.get(company.companyId);

    if (existing) {
      if (!existing.roles.includes(company.role)) {
        existing.roles.push(company.role);
      }
      continue;
    }

    grouped.set(company.companyId, {
      companyId: company.companyId,
      companySlug: company.companySlug,
      companyName: company.companyName,
      roles: [company.role],
      exchange: company.exchange,
      ticker: company.ticker
    });
  }

  return Array.from(grouped.values()).sort((left, right) =>
    left.companyName.localeCompare(right.companyName)
  );
}

function createSourceRecord(input: Omit<SourceTrace, "id">): SourceTrace {
  return {
    id: createId("source", input.entityType, input.entityId, input.sourceUrl),
    ...input
  };
}

let datasetPromise: Promise<MockDataset> | null = null;

async function buildMockDataset(): Promise<MockDataset> {
  const [companyFixtures, cableFixtures, incidentFixtures, measurementFixtures] =
    await Promise.all([
      companyEnrichmentAdapter.normalize(),
      cableCatalogAdapter.normalize(),
      modaAdapter.normalize(),
      networkMetricsAdapter.normalize()
    ]);

  const sources: SourceTrace[] = [];

  const companies = companyFixtures.map((company) => {
    const companyId = createId("company", company.slug);

    sources.push(
      createSourceRecord({
        entityType: "COMPANY",
        entityId: companyId,
        sourceUrl: `https://mock.local/companies/${company.slug}`,
        sourceLabel: "MOCK Company Enrichment Adapter",
        sourceType: "MOCK",
        sourceConfidence: "HIGH",
        fetchedAt: FIXTURE_FETCHED_AT.toISOString(),
        lastVerifiedAt: FIXTURE_FETCHED_AT.toISOString(),
        hash: stableHash(JSON.stringify(company)),
        rawExcerpt: `${company.slug}:${company.exchange ?? "n/a"}:${company.ticker ?? "n/a"}`
      })
    );

    return {
      id: companyId,
      slug: company.slug,
      name: company.name,
      legalName: company.legalName,
      country: company.country,
      listedStatus: company.listedStatus,
      exchange: company.exchange,
      ticker: company.ticker,
      parentCompany: company.parentCompany,
      website: company.website,
      description: company.description
    };
  });

  const companyMap = new Map(companies.map((company) => [company.slug, company]));

  const cableMap = new Map(
    cableFixtures.map((cable) => {
      const cableId = createId("cable", cable.slug);
      const landingPoints = cable.landingPoints.map((landingPoint, index) => ({
        id: createId("landing", cable.slug, String(index), landingPoint.name),
        name: landingPoint.name,
        country: landingPoint.country,
        region: landingPoint.region,
        lat: landingPoint.lat,
        lng: landingPoint.lng,
        isTaiwan: landingPoint.isTaiwan,
        landingOrder: landingPoint.landingOrder
      }));

      sources.push(
        createSourceRecord({
          entityType: "CABLE",
          entityId: cableId,
          sourceUrl: `https://mock.local/catalog/cables/${cable.slug}`,
          sourceLabel: "MOCK Cable Catalog",
          sourceType: "MOCK",
          sourceConfidence: "HIGH",
          fetchedAt: FIXTURE_FETCHED_AT.toISOString(),
          lastVerifiedAt: FIXTURE_FETCHED_AT.toISOString(),
          hash: stableHash(JSON.stringify(cable)),
          rawExcerpt: `${cable.shortName}:${cable.routeSummary ?? ""}`
        })
      );

      landingPoints.forEach((landingPoint) => {
        sources.push(
          createSourceRecord({
            entityType: "LANDING_POINT",
            entityId: landingPoint.id,
            sourceUrl: `https://mock.local/catalog/cables/${cable.slug}`,
            sourceLabel: "MOCK Cable Catalog",
            sourceType: "MOCK",
            sourceConfidence: "HIGH",
            fetchedAt: FIXTURE_FETCHED_AT.toISOString(),
            lastVerifiedAt: FIXTURE_FETCHED_AT.toISOString(),
            hash: stableHash(`${cable.slug}:${landingPoint.name}:${landingPoint.country}`),
            rawExcerpt: `${landingPoint.name}:${landingPoint.country}:${landingPoint.region}`
          })
        );
      });

      const companyRoles: CableCompanyView[] = cable.companies.map((relation) => {
        const mappedRelation = mapCableCompanyRoleFixture(cable.slug, relation);
        const company = companyMap.get(mappedRelation.companySlug);

        if (!company) {
          throw new Error(`Missing company enrichment for ${mappedRelation.companySlug}`);
        }

        const roleId = createId(
          "role",
          cable.slug,
          mappedRelation.companySlug,
          mappedRelation.role,
          mappedRelation.sourceUrl
        );

        sources.push(
          createSourceRecord({
            entityType: "CABLE_COMPANY_ROLE",
            entityId: roleId,
            sourceUrl: mappedRelation.sourceUrl,
            sourceLabel: mappedRelation.sourceLabel,
            sourceType: "MOCK",
            sourceConfidence: mappedRelation.sourceConfidence,
            fetchedAt: mappedRelation.lastVerifiedAt.toISOString(),
            lastVerifiedAt: mappedRelation.lastVerifiedAt.toISOString(),
            hash: stableHash(mappedRelation.sourceRecord.rawExcerpt),
            rawExcerpt: mappedRelation.sourceRecord.rawExcerpt
          })
        );

        return {
          id: roleId,
          companyId: company.id,
          companySlug: company.slug,
          companyName: company.name,
          legalName: company.legalName,
          country: company.country,
          listedStatus: company.listedStatus,
          exchange: company.exchange,
          ticker: company.ticker,
          website: company.website,
          role: mappedRelation.role,
          notes: mappedRelation.notes,
          sourceUrl: mappedRelation.sourceUrl,
          sourceLabel: mappedRelation.sourceLabel,
          sourceConfidence: mappedRelation.sourceConfidence,
          lastVerifiedAt: mappedRelation.lastVerifiedAt.toISOString()
        };
      });

      const relevantRegionKeys = Array.from(
        new Set(
          landingPoints
            .map((landingPoint) => countryRegionMap[landingPoint.country])
            .filter((regionKey): regionKey is string => Boolean(regionKey))
        )
      );

      return [
        cable.slug,
        {
          id: cableId,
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
          ownerNotes: cable.ownerNotes,
          landingPoints,
          companies: companyRoles,
          incidents: [] as IncidentView[],
          scores: [] as ScoreSummary[],
          measurements: [] as RegionMetricSeries[],
          sources: [] as SourceTrace[],
          relevantRegionKeys
        }
      ] as const;
    })
  );

  const incidents = incidentFixtures
    .map((incident) => {
      const cable = incident.cableSlug ? cableMap.get(incident.cableSlug) : null;
      const incidentId = createId(
        "incident",
        incident.cableSlug ?? incident.locationText ?? "region",
        incident.title
      );

      const mappedIncident: IncidentView = {
        id: incidentId,
        cableId: cable?.id ?? null,
        cableSlug: cable?.slug ?? null,
        cableName: cable?.name ?? null,
        title: incident.title,
        summary: incident.summary,
        incidentType: incident.incidentType,
        severity: incident.severity,
        status: incident.status,
        startedAt: new Date(incident.startedAt).toISOString(),
        detectedAt: new Date(incident.detectedAt).toISOString(),
        resolvedAt: toIso(incident.resolvedAt),
        locationText: incident.locationText,
        sourceUrl: incident.sourceUrl,
        sourceLabel: incident.sourceLabel,
        sourceConfidence: incident.sourceConfidence
      };

      sources.push(
        createSourceRecord({
          entityType: "INCIDENT",
          entityId: incidentId,
          sourceUrl: incident.sourceUrl,
          sourceLabel: incident.sourceLabel,
          sourceType: "MOCK",
          sourceConfidence: incident.sourceConfidence,
          fetchedAt: new Date(incident.detectedAt).toISOString(),
          lastVerifiedAt: new Date(incident.detectedAt).toISOString(),
          hash: stableHash(JSON.stringify(incident.rawPayload ?? incident.summary)),
          rawExcerpt: incident.summary
        })
      );

      return mappedIncident;
    })
    .sort((left, right) => compareDateDesc(left.startedAt, right.startedAt));

  incidents.forEach((incident) => {
    if (incident.cableSlug) {
      cableMap.get(incident.cableSlug)?.incidents.push(incident);
    }
  });

  const measurementPoints = measurementFixtures.map((measurement) => {
    const measurementId = createId(
      "measurement",
      measurement.regionKey,
      measurement.measurementType,
      measurement.measuredAt.toISOString()
    );

    sources.push(
      createSourceRecord({
        entityType: "MEASUREMENT",
        entityId: measurementId,
        sourceUrl: measurement.sourceUrl ?? `https://mock.local/metrics/${measurement.regionKey}`,
        sourceLabel: measurement.sourceLabel,
        sourceType: "MOCK",
        sourceConfidence: measurement.sourceConfidence,
        fetchedAt: measurement.measuredAt.toISOString(),
        lastVerifiedAt: measurement.measuredAt.toISOString(),
        hash: stableHash(
          `${measurement.regionKey}:${measurement.measurementType}:${measurement.value}:${measurement.measuredAt.toISOString()}`
        ),
        rawExcerpt: `${measurement.targetName} ${measurement.measurementType} ${measurement.value}${measurement.unit}`
      })
    );

    return {
      id: measurementId,
      regionKey: measurement.regionKey,
      targetName: measurement.targetName,
      measurementType: measurement.measurementType,
      value: measurement.value,
      unit: measurement.unit,
      baselineValue: measurement.baselineValue,
      deviationPct: measurement.deviationPct,
      measuredAt: measurement.measuredAt.toISOString(),
      sourceUrl: measurement.sourceUrl,
      sourceLabel: measurement.sourceLabel,
      sourceConfidence: measurement.sourceConfidence
    };
  });

  const regionMetricsMap = new Map<string, RegionMetricSeries>();
  const latestMeasurementByRegion = new Map<
    string,
    Record<string, { value: number; deviationPct: number | null }>
  >();

  measurementPoints
    .sort((left, right) => compareDateDesc(left.measuredAt, right.measuredAt))
    .forEach((measurement) => {
      const grouped =
        regionMetricsMap.get(measurement.regionKey) ??
        {
          regionKey: measurement.regionKey,
          label: regionLabels[measurement.regionKey] ?? measurement.regionKey,
          latestScore: null,
          measurements: []
        };

      grouped.measurements.push(measurement);
      regionMetricsMap.set(measurement.regionKey, grouped);

      const latestByType = latestMeasurementByRegion.get(measurement.regionKey) ?? {};
      if (!latestByType[measurement.measurementType]) {
        latestByType[measurement.measurementType] = {
          value: measurement.value,
          deviationPct: measurement.deviationPct
        };
        latestMeasurementByRegion.set(measurement.regionKey, latestByType);
      }
    });

  regionMetricsMap.forEach((series) => {
    series.measurements.sort((left, right) => left.measuredAt.localeCompare(right.measuredAt));

    const latestMetrics = latestMeasurementByRegion.get(series.regionKey) ?? {};
    const scoreResult = computeInternetSmoothnessScore({
      regionKey: series.regionKey,
      latencyDeviationPct: latestMetrics.LATENCY?.deviationPct ?? null,
      packetLossPct: latestMetrics.PACKET_LOSS?.value ?? null,
      jitterMs: latestMetrics.JITTER?.value ?? null,
      routeChangeCount: latestMetrics.ROUTE_CHANGE?.value ?? null,
      availabilityPct: latestMetrics.AVAILABILITY?.value ?? null
    });

    const scoreId = createId("score", "internet", series.regionKey);
    const scoreSummary: ScoreSummary = {
      id: scoreId,
      scoreType: "INTERNET_SMOOTHNESS",
      score: scoreResult.score,
      band: scoreResult.band,
      explanation: scoreResult.explanation,
      computedAt: SCORES_COMPUTED_AT.toISOString(),
      factors: scoreResult.factors
    };

    series.latestScore = scoreSummary;

    sources.push(
      createSourceRecord({
        entityType: "HEALTH_SCORE",
        entityId: scoreId,
        sourceUrl: "internal://scoring/internet_smoothness",
        sourceLabel: "Deterministic Rule Engine",
        sourceType: "INTERNAL_RULE",
        sourceConfidence: "HIGH",
        fetchedAt: SCORES_COMPUTED_AT.toISOString(),
        lastVerifiedAt: SCORES_COMPUTED_AT.toISOString(),
        hash: stableHash(JSON.stringify(scoreResult.factors)),
        rawExcerpt: scoreResult.explanation
      })
    );
  });

  const cables: CableDetail[] = Array.from(cableMap.values())
    .map((cable) => {
      const activeIncidents = cable.incidents
        .filter((incident) => incident.status === "OPEN" || incident.status === "MONITORING")
        .map((incident) => ({
          title: incident.title,
          severity: incident.severity,
          status: (incident.status === "MONITORING" ? "MONITORING" : "OPEN") as
            | "OPEN"
            | "MONITORING",
          incidentType: incident.incidentType,
          startedAt: new Date(incident.startedAt),
          sourceConfidence: incident.sourceConfidence
        }));

      const cableHealth = computeCableHealthScore({
        cableStatus: cable.status,
        incidents: activeIncidents,
        computedAt: SCORES_COMPUTED_AT
      });

      const cableHealthId = createId("score", "cable", cable.slug);
      const cableHealthScore: ScoreSummary = {
        id: cableHealthId,
        scoreType: "CABLE_HEALTH",
        score: cableHealth.score,
        band: cableHealth.band,
        explanation: cableHealth.explanation,
        computedAt: SCORES_COMPUTED_AT.toISOString(),
        factors: cableHealth.factors
      };

      sources.push(
        createSourceRecord({
          entityType: "HEALTH_SCORE",
          entityId: cableHealthId,
          sourceUrl: "internal://scoring/cable_health",
          sourceLabel: "Deterministic Rule Engine",
          sourceType: "INTERNAL_RULE",
          sourceConfidence: "HIGH",
          fetchedAt: SCORES_COMPUTED_AT.toISOString(),
          lastVerifiedAt: SCORES_COMPUTED_AT.toISOString(),
          hash: stableHash(JSON.stringify(cableHealth.factors)),
          rawExcerpt: cableHealth.explanation
        })
      );

      const measurements = cable.relevantRegionKeys
        .map((regionKey) => regionMetricsMap.get(regionKey))
        .filter((entry): entry is RegionMetricSeries => Boolean(entry));

      const cableSources = sources
        .filter((source) =>
          source.entityId === cable.id ||
          cable.companies.some((company) => company.id === source.entityId) ||
          cable.incidents.some((incident) => incident.id === source.entityId) ||
          source.entityId === cableHealthId
        )
        .sort((left, right) => compareDateDesc(left.fetchedAt, right.fetchedAt));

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
        landingPoints: cable.landingPoints,
        companies: cable.companies.sort((left, right) =>
          left.companyName.localeCompare(right.companyName)
        ),
        incidents: cable.incidents.sort((left, right) =>
          compareDateDesc(left.startedAt, right.startedAt)
        ),
        scores: [cableHealthScore],
        measurements,
        sources: cableSources
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name));

  const companiesDetailed: CompanyDetail[] = companies
    .map((company) => {
      const associatedCables = cables
        .flatMap((cable) =>
          cable.companies
            .filter((role) => role.companyId === company.id)
            .map((role) => ({
              id: role.id,
              cableId: cable.id,
              cableSlug: cable.slug,
              cableName: cable.name,
              role: role.role,
              notes: role.notes,
              sourceUrl: role.sourceUrl,
              sourceLabel: role.sourceLabel,
              sourceConfidence: role.sourceConfidence,
              lastVerifiedAt: role.lastVerifiedAt
            }))
        )
        .sort((left, right) => left.cableName.localeCompare(right.cableName));

      const relatedCableIds = new Set(associatedCables.map((cable) => cable.cableId));
      const relatedIncidents = incidents
        .filter((incident) => incident.cableId && relatedCableIds.has(incident.cableId))
        .slice(0, 12);

      const roleSummary = Object.fromEntries(
        companyRoles.map((role) => [role, 0])
      ) as Record<CompanyRole, number>;

      associatedCables.forEach((cable) => {
        roleSummary[cable.role] += 1;
      });

      const companySources = sources
        .filter((source) =>
          source.entityId === company.id ||
          associatedCables.some((association) => association.id === source.entityId)
        )
        .sort((left, right) => compareDateDesc(left.fetchedAt, right.fetchedAt));

      return {
        id: company.id,
        slug: company.slug,
        name: company.name,
        legalName: company.legalName,
        country: company.country,
        listedStatus: company.listedStatus,
        exchange: company.exchange,
        ticker: company.ticker,
        parentCompany: company.parentCompany,
        website: company.website,
        description: company.description,
        associatedCables,
        roleSummary,
        relatedIncidents,
        sources: companySources
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name));

  const regionMetrics = Array.from(regionMetricsMap.values()).sort((left, right) =>
    left.label.localeCompare(right.label)
  );

  const cableHealthScores = cables.flatMap((cable) =>
    cable.scores.filter((score) => score.scoreType === "CABLE_HEALTH")
  );
  const regionScores = regionMetrics.flatMap((region) =>
    region.latestScore ? [region.latestScore] : []
  );

  const summary: DashboardSummary = {
    totalTaiwanRelatedCables: cables.filter((cable) => cable.taiwanRelated).length,
    activeIncidents: incidents.filter(
      (incident) => incident.status === "OPEN" || incident.status === "MONITORING"
    ).length,
    listedCompaniesCount: companiesDetailed.filter(
      (company) => company.listedStatus === "LISTED"
    ).length,
    avgCableHealth:
      cableHealthScores.length > 0
        ? Math.round(
            cableHealthScores.reduce((sum, score) => sum + score.score, 0) /
              cableHealthScores.length
          )
        : 0,
    avgInternetSmoothness:
      regionScores.length > 0
        ? Math.round(
            regionScores.reduce((sum, score) => sum + score.score, 0) / regionScores.length
          )
        : 0,
    lastUpdatedAt: SCORES_COMPUTED_AT.toISOString()
  };

  const latestIngestionRun: IngestionRunSummary = {
    id: createId("ingestion", "mock-runtime-bootstrap"),
    jobName: "mock-runtime-bootstrap",
    status: "SUCCESS",
    startedAt: FIXTURE_FETCHED_AT.toISOString(),
    finishedAt: SCORES_COMPUTED_AT.toISOString(),
    recordsCreated:
      companiesDetailed.length +
      cables.length +
      incidents.length +
      measurementPoints.length +
      cableHealthScores.length +
      regionScores.length,
    recordsUpdated: 0,
    recordsSkipped: 0,
    errorMessage: null,
    metadata: {
      mode: "mock",
      companies: companiesDetailed.length,
      cables: cables.length,
      incidents: incidents.length,
      measurements: measurementPoints.length,
      scores: cableHealthScores.length + regionScores.length
    }
  };

  return {
    summary,
    cables,
    companies: companiesDetailed,
    incidents,
    regionMetrics,
    sources: sources.sort((left, right) => compareDateDesc(left.fetchedAt, right.fetchedAt)),
    latestIngestionRun
  };
}

async function getDataset() {
  if (!datasetPromise) {
    datasetPromise = buildMockDataset();
  }

  return datasetPromise;
}

export async function getMockDashboardSummary() {
  const dataset = await getDataset();
  return dataset.summary;
}

export async function getMockDashboardOverview() {
  const dataset = await getDataset();
  const cableStatusDistribution = dataset.cables.reduce<Record<string, number>>((acc, cable) => {
    acc[cable.status] = (acc[cable.status] ?? 0) + 1;
    return acc;
  }, {});

  return {
    summary: dataset.summary,
    cables: dataset.cables
      .filter((cable) => cable.taiwanRelated)
      .map((cable) => ({
        id: cable.id,
        slug: cable.slug,
        name: cable.name,
        shortName: cable.shortName,
        status: cable.status,
        landingPoints: cable.landingPoints,
        associatedCompanies: toAssociatedCompanies(cable.companies),
        cableHealth:
          cable.scores.find((score) => score.scoreType === "CABLE_HEALTH") ?? null
      })),
    cableStatusDistribution,
    activeIncidents: dataset.incidents
      .filter((incident) => incident.status === "OPEN" || incident.status === "MONITORING")
      .slice(0, 8),
    regionScores: dataset.regionMetrics
      .flatMap((metric) =>
        metric.latestScore
          ? [{ ...metric.latestScore, regionLabel: metric.label }]
          : []
      )
      .sort((left, right) => left.regionLabel.localeCompare(right.regionLabel)),
    recentSources: dataset.sources.slice(0, 10)
  };
}

export async function getMockCableList(filters: {
  taiwanRelated?: boolean;
  status?: string;
  company?: string;
  q?: string;
}): Promise<CableListItem[]> {
  const dataset = await getDataset();

  return dataset.cables
    .filter((cable) => {
      if (filters.taiwanRelated !== undefined && cable.taiwanRelated !== filters.taiwanRelated) {
        return false;
      }

      if (filters.status && cable.status !== filters.status) {
        return false;
      }

      if (filters.company) {
        const query = filters.company.toLowerCase();
        const matchesCompany = cable.companies.some(
          (company) =>
            company.companySlug.toLowerCase() === query ||
            company.companyName.toLowerCase().includes(query)
        );

        if (!matchesCompany) {
          return false;
        }
      }

      if (filters.q) {
        const query = filters.q.toLowerCase();
        const matchesQuery =
          cable.name.toLowerCase().includes(query) ||
          cable.shortName.toLowerCase().includes(query) ||
          (cable.routeSummary ?? "").toLowerCase().includes(query);

        if (!matchesQuery) {
          return false;
        }
      }

      return true;
    })
    .map((cable) => {
      const relevantSmoothness =
        cable.measurements.find((measurement) => measurement.latestScore)?.latestScore ?? null;

      return {
        id: cable.id,
        slug: cable.slug,
        name: cable.name,
        shortName: cable.shortName,
        status: cable.status,
        systemType: cable.systemType,
        taiwanRelated: cable.taiwanRelated,
        routeSummary: cable.routeSummary,
        companyCount: cable.companies.length,
        landingPointCount: cable.landingPoints.length,
        cableHealth:
          cable.scores.find((score) => score.scoreType === "CABLE_HEALTH") ?? null,
        internetSmoothness: relevantSmoothness
      };
    });
}

export async function getMockCableDetail(slug: string) {
  const dataset = await getDataset();
  return dataset.cables.find((cable) => cable.slug === slug) ?? null;
}

export async function getMockCompanyList(filters: {
  listedStatus?: string;
  exchange?: string;
  role?: string;
  cable?: string;
  region?: string;
  q?: string;
}): Promise<CompanyListItem[]> {
  const dataset = await getDataset();
  const cableMap = new Map(dataset.cables.map((cable) => [cable.id, cable]));

  return dataset.companies
    .filter((company) => {
      if (filters.listedStatus && company.listedStatus !== filters.listedStatus) {
        return false;
      }

      if (
        filters.exchange &&
        (company.exchange ?? "").toLowerCase() !== filters.exchange.toLowerCase()
      ) {
        return false;
      }

      if (filters.role && !company.associatedCables.some((cable) => cable.role === filters.role)) {
        return false;
      }

      if (
        filters.cable &&
        !company.associatedCables.some(
          (cable) => cable.cableSlug.toLowerCase() === filters.cable?.toLowerCase()
        )
      ) {
        return false;
      }

      if (filters.region) {
        const query = filters.region.toLowerCase();
        const matchesRegion = company.associatedCables.some((association) => {
          const cable = cableMap.get(association.cableId);

          return cable?.landingPoints.some(
            (landingPoint) =>
              landingPoint.country.toLowerCase() === query ||
              landingPoint.region.toLowerCase().includes(query)
          );
        });

        if (!matchesRegion) {
          return false;
        }
      }

      if (filters.q) {
        const query = filters.q.toLowerCase();
        const matchesQuery =
          company.name.toLowerCase().includes(query) ||
          (company.ticker ?? "").toLowerCase().includes(query) ||
          company.country.toLowerCase().includes(query);

        if (!matchesQuery) {
          return false;
        }
      }

      return true;
    })
    .map((company) => ({
      id: company.id,
      slug: company.slug,
      name: company.name,
      legalName: company.legalName,
      country: company.country,
      listedStatus: company.listedStatus,
      exchange: company.exchange,
      ticker: company.ticker,
      website: company.website,
      cableCount: new Set(company.associatedCables.map((cable) => cable.cableId)).size,
      topRoles: Array.from(
        new Set(company.associatedCables.map((cable) => cable.role))
      ).slice(0, 3)
    }));
}

export async function getMockCompanyDetail(slug: string) {
  const dataset = await getDataset();
  return dataset.companies.find((company) => company.slug === slug) ?? null;
}

export async function getMockIncidentList(filters: {
  status?: string;
  severity?: string;
  cable?: string;
  incidentType?: string;
}) {
  const dataset = await getDataset();

  return dataset.incidents.filter((incident) => {
    if (filters.status && incident.status !== filters.status) {
      return false;
    }

    if (filters.severity && incident.severity !== filters.severity) {
      return false;
    }

    if (filters.incidentType && incident.incidentType !== filters.incidentType) {
      return false;
    }

    if (filters.cable && incident.cableSlug?.toLowerCase() !== filters.cable.toLowerCase()) {
      return false;
    }

    return true;
  });
}

export async function getMockRegionMetricsDataset() {
  const dataset = await getDataset();
  return dataset.regionMetrics;
}

export async function getMockSourceList(filters: {
  entityType?: SourceEntityType;
  entityId?: string;
}) {
  const dataset = await getDataset();

  return dataset.sources.filter((source) => {
    if (filters.entityType && source.entityType !== filters.entityType) {
      return false;
    }

    if (filters.entityId && source.entityId !== filters.entityId) {
      return false;
    }

    return true;
  });
}

export async function getMockHealthStatus() {
  const dataset = await getDataset();

  return {
    app: "ok" as const,
    db: "mock" as const,
    latestIngestionRun: dataset.latestIngestionRun
  };
}

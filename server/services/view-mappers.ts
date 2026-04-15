import type {
  CableCompanyRole,
  Company,
  HealthScore,
  Incident,
  LandingPoint,
  SourceRecord
} from "@prisma/client";
import type {
  CableCompanyView,
  IncidentView,
  LandingPointView,
  MeasurementPoint,
  ScoreSummary,
  SourceTrace
} from "@/types/domain";

export function mapLandingPoint(landingPoint: LandingPoint): LandingPointView {
  return {
    id: landingPoint.id,
    name: landingPoint.name,
    country: landingPoint.country,
    region: landingPoint.region,
    lat: landingPoint.lat,
    lng: landingPoint.lng,
    isTaiwan: landingPoint.isTaiwan,
    landingOrder: landingPoint.landingOrder
  };
}

export function mapCableCompanyRole(
  role: CableCompanyRole & { company: Company }
): CableCompanyView {
  return {
    id: role.id,
    companyId: role.companyId,
    companySlug: role.company.slug,
    companyName: role.company.name,
    legalName: role.company.legalName,
    country: role.company.country,
    listedStatus: role.company.listedStatus,
    exchange: role.company.exchange,
    ticker: role.company.ticker,
    website: role.company.website,
    role: role.role,
    notes: role.notes,
    sourceUrl: role.sourceUrl,
    sourceLabel: role.sourceLabel,
    sourceConfidence: role.sourceConfidence,
    lastVerifiedAt: role.lastVerifiedAt.toISOString()
  };
}

export function mapIncident(
  incident: Incident & { cable?: { slug: string; name: string } | null }
): IncidentView {
  return {
    id: incident.id,
    cableId: incident.cableId,
    cableSlug: incident.cable?.slug ?? null,
    cableName: incident.cable?.name ?? null,
    title: incident.title,
    summary: incident.summary,
    incidentType: incident.incidentType,
    severity: incident.severity,
    status: incident.status,
    startedAt: incident.startedAt.toISOString(),
    detectedAt: incident.detectedAt.toISOString(),
    resolvedAt: incident.resolvedAt?.toISOString() ?? null,
    locationText: incident.locationText,
    sourceUrl: incident.sourceUrl,
    sourceLabel: incident.sourceLabel,
    sourceConfidence: incident.sourceConfidence
  };
}

export function mapScore(score: HealthScore): ScoreSummary {
  return {
    id: score.id,
    scoreType: score.scoreType,
    score: score.score,
    band: score.band,
    explanation: score.explanation,
    computedAt: score.computedAt.toISOString(),
    factors: score.factors as Record<string, unknown>
  };
}

export function mapSourceRecord(source: SourceRecord): SourceTrace {
  return {
    id: source.id,
    entityType: source.entityType,
    entityId: source.entityId,
    sourceUrl: source.sourceUrl,
    sourceLabel: source.sourceLabel,
    sourceType: source.sourceType,
    sourceConfidence: source.sourceConfidence,
    fetchedAt: source.fetchedAt.toISOString(),
    lastVerifiedAt: source.lastVerifiedAt?.toISOString() ?? null,
    hash: source.hash,
    rawExcerpt: source.rawExcerpt
  };
}

export function mapMeasurement(measurement: {
  id: string;
  regionKey: string;
  targetName: string;
  measurementType: MeasurementPoint["measurementType"];
  value: number;
  unit: string;
  baselineValue: number | null;
  deviationPct: number | null;
  measuredAt: Date;
  sourceUrl: string | null;
  sourceLabel: string;
  sourceConfidence: MeasurementPoint["sourceConfidence"];
}): MeasurementPoint {
  return {
    id: measurement.id,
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
}

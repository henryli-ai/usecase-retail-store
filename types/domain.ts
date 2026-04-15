export const cableStatuses = [
  "ONLINE",
  "AFFECTED",
  "OUTAGE",
  "PLANNED_MAINTENANCE",
  "UNKNOWN"
] as const;

export const systemTypes = ["INTERNATIONAL", "DOMESTIC"] as const;
export const listedStatuses = [
  "LISTED",
  "OTC",
  "PRIVATE",
  "GOVERNMENT",
  "UNKNOWN"
] as const;
export const companyRoles = [
  "OWNER",
  "OPERATOR",
  "CONSORTIUM_MEMBER",
  "LANDING_PARTY",
  "MAINTENANCE_NOTICE_PUBLISHER",
  "INVESTOR",
  "OTHER"
] as const;
export const incidentTypes = [
  "CABLE_FAULT",
  "PARTIAL_FAULT",
  "POWER_ISSUE",
  "ROUTE_SHIFT",
  "LATENCY_SPIKE",
  "PACKET_LOSS",
  "BGP_ANOMALY",
  "PLANNED_MAINTENANCE",
  "OTHER"
] as const;
export const incidentStatuses = ["OPEN", "MONITORING", "RESOLVED", "UNKNOWN"] as const;
export const severities = ["INFO", "LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export const measurementTypes = [
  "LATENCY",
  "PACKET_LOSS",
  "JITTER",
  "ROUTE_CHANGE",
  "AVAILABILITY"
] as const;
export const scoreTypes = ["CABLE_HEALTH", "INTERNET_SMOOTHNESS"] as const;
export const scoreBands = ["GREEN", "YELLOW", "RED", "UNKNOWN"] as const;
export const sourceTypes = [
  "OFFICIAL",
  "INDUSTRY_REFERENCE",
  "PUBLIC_DATASET",
  "MOCK",
  "INTERNAL_RULE"
] as const;
export const sourceConfidences = ["HIGH", "MEDIUM", "LOW"] as const;
export const sourceEntityTypes = [
  "CABLE",
  "LANDING_POINT",
  "COMPANY",
  "CABLE_COMPANY_ROLE",
  "INCIDENT",
  "MEASUREMENT",
  "HEALTH_SCORE"
] as const;

export type CableStatus = (typeof cableStatuses)[number];
export type SystemType = (typeof systemTypes)[number];
export type ListedStatus = (typeof listedStatuses)[number];
export type CompanyRole = (typeof companyRoles)[number];
export type IncidentType = (typeof incidentTypes)[number];
export type IncidentStatus = (typeof incidentStatuses)[number];
export type Severity = (typeof severities)[number];
export type MeasurementType = (typeof measurementTypes)[number];
export type ScoreType = (typeof scoreTypes)[number];
export type ScoreBand = (typeof scoreBands)[number];
export type SourceType = (typeof sourceTypes)[number];
export type SourceConfidence = (typeof sourceConfidences)[number];
export type SourceEntityType = (typeof sourceEntityTypes)[number];

export interface SourceTrace {
  id: string;
  entityType: SourceEntityType;
  entityId: string;
  sourceUrl: string;
  sourceLabel: string;
  sourceType: SourceType;
  sourceConfidence: SourceConfidence;
  fetchedAt: string;
  lastVerifiedAt: string | null;
  hash: string | null;
  rawExcerpt: string | null;
}

export interface ScoreSummary {
  id: string;
  scoreType: ScoreType;
  score: number;
  band: ScoreBand;
  explanation: string;
  computedAt: string;
  factors: Record<string, unknown>;
}

export interface LandingPointView {
  id: string;
  name: string;
  country: string;
  region: string;
  lat: number;
  lng: number;
  isTaiwan: boolean;
  landingOrder: number | null;
}

export interface CableCompanyView {
  id: string;
  companyId: string;
  companySlug: string;
  companyName: string;
  legalName: string | null;
  country: string;
  listedStatus: ListedStatus;
  exchange: string | null;
  ticker: string | null;
  website: string | null;
  role: CompanyRole;
  notes: string | null;
  sourceUrl: string;
  sourceLabel: string;
  sourceConfidence: SourceConfidence;
  lastVerifiedAt: string;
}

export interface IncidentView {
  id: string;
  cableId: string | null;
  cableSlug: string | null;
  cableName: string | null;
  title: string;
  summary: string;
  incidentType: IncidentType;
  severity: Severity;
  status: IncidentStatus;
  startedAt: string;
  detectedAt: string;
  resolvedAt: string | null;
  locationText: string | null;
  sourceUrl: string;
  sourceLabel: string;
  sourceConfidence: SourceConfidence;
}

export interface MeasurementPoint {
  id: string;
  regionKey: string;
  targetName: string;
  measurementType: MeasurementType;
  value: number;
  unit: string;
  baselineValue: number | null;
  deviationPct: number | null;
  measuredAt: string;
  sourceUrl: string | null;
  sourceLabel: string;
  sourceConfidence: SourceConfidence;
}

export interface RegionMetricSeries {
  regionKey: string;
  label: string;
  latestScore: ScoreSummary | null;
  measurements: MeasurementPoint[];
}

export interface CableListItem {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  status: CableStatus;
  systemType: SystemType;
  taiwanRelated: boolean;
  routeSummary: string | null;
  companyCount: number;
  landingPointCount: number;
  cableHealth: ScoreSummary | null;
  internetSmoothness: ScoreSummary | null;
}

export interface CableDetail {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  status: CableStatus;
  systemType: SystemType;
  taiwanRelated: boolean;
  description: string | null;
  notes: string | null;
  routeSummary: string | null;
  capacityText: string | null;
  ownerNotes: string | null;
  landingPoints: LandingPointView[];
  companies: CableCompanyView[];
  incidents: IncidentView[];
  scores: ScoreSummary[];
  measurements: RegionMetricSeries[];
  sources: SourceTrace[];
}

export interface CompanyListItem {
  id: string;
  slug: string;
  name: string;
  legalName: string | null;
  country: string;
  listedStatus: ListedStatus;
  exchange: string | null;
  ticker: string | null;
  website: string | null;
  cableCount: number;
  topRoles: CompanyRole[];
}

export interface CompanyCableAssociationView {
  id: string;
  cableId: string;
  cableSlug: string;
  cableName: string;
  role: CompanyRole;
  notes: string | null;
  sourceUrl: string;
  sourceLabel: string;
  sourceConfidence: SourceConfidence;
  lastVerifiedAt: string;
}

export interface CompanyDetail {
  id: string;
  slug: string;
  name: string;
  legalName: string | null;
  country: string;
  listedStatus: ListedStatus;
  exchange: string | null;
  ticker: string | null;
  parentCompany: string | null;
  website: string | null;
  description: string | null;
  associatedCables: CompanyCableAssociationView[];
  roleSummary: Record<CompanyRole, number>;
  relatedIncidents: IncidentView[];
  sources: SourceTrace[];
}

export interface DashboardSummary {
  totalTaiwanRelatedCables: number;
  activeIncidents: number;
  listedCompaniesCount: number;
  avgCableHealth: number;
  avgInternetSmoothness: number;
  lastUpdatedAt: string | null;
}

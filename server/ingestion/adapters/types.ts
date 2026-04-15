import type {
  CableStatus,
  CompanyRole,
  IncidentStatus,
  IncidentType,
  ListedStatus,
  Severity,
  SourceConfidence,
  SystemType
} from "@/types/domain";

export interface CatalogCompanyRoleFixture {
  companySlug: string;
  role: CompanyRole;
  notes: string | null;
  sourceUrl: string;
  sourceLabel: string;
  sourceConfidence: SourceConfidence;
  lastVerifiedAt: string;
}

export interface LandingPointFixture {
  name: string;
  country: string;
  region: string;
  lat: number;
  lng: number;
  isTaiwan: boolean;
  landingOrder: number | null;
}

export interface CableCatalogFixture {
  slug: string;
  name: string;
  shortName: string;
  systemType: SystemType;
  status: CableStatus;
  taiwanRelated: boolean;
  description: string | null;
  notes: string | null;
  routeSummary: string | null;
  capacityText: string | null;
  ownerNotes: string | null;
  landingPoints: LandingPointFixture[];
  companies: CatalogCompanyRoleFixture[];
}

export interface CompanyEnrichmentFixture {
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
}

export interface IncidentFixture {
  cableSlug: string | null;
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
  rawPayload: Record<string, unknown> | null;
}

export interface RawMetricSample {
  regionKey: string;
  targetName: string;
  kind: "latency" | "packetLoss" | "jitter" | "routeChange" | "availability";
  value: number;
  unit: string;
  baselineValue?: number;
  measuredAt: string;
  cableSlug?: string;
  sourceUrl?: string | null;
  sourceLabel: string;
  sourceConfidence: SourceConfidence;
}

export interface NormalizedMetricSample {
  regionKey: string;
  targetName: string;
  measurementType: "LATENCY" | "PACKET_LOSS" | "JITTER" | "ROUTE_CHANGE" | "AVAILABILITY";
  value: number;
  unit: string;
  baselineValue: number | null;
  deviationPct: number | null;
  measuredAt: Date;
  cableSlug: string | null;
  sourceUrl: string | null;
  sourceLabel: string;
  sourceConfidence: SourceConfidence;
}

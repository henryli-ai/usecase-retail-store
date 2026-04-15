-- CreateEnum
CREATE TYPE "SystemType" AS ENUM ('INTERNATIONAL', 'DOMESTIC');
CREATE TYPE "CableStatus" AS ENUM ('ONLINE', 'AFFECTED', 'OUTAGE', 'PLANNED_MAINTENANCE', 'UNKNOWN');
CREATE TYPE "ListedStatus" AS ENUM ('LISTED', 'OTC', 'PRIVATE', 'GOVERNMENT', 'UNKNOWN');
CREATE TYPE "CompanyRole" AS ENUM ('OWNER', 'OPERATOR', 'CONSORTIUM_MEMBER', 'LANDING_PARTY', 'MAINTENANCE_NOTICE_PUBLISHER', 'INVESTOR', 'OTHER');
CREATE TYPE "IncidentType" AS ENUM ('CABLE_FAULT', 'PARTIAL_FAULT', 'POWER_ISSUE', 'ROUTE_SHIFT', 'LATENCY_SPIKE', 'PACKET_LOSS', 'BGP_ANOMALY', 'PLANNED_MAINTENANCE', 'OTHER');
CREATE TYPE "Severity" AS ENUM ('INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE "IncidentStatus" AS ENUM ('OPEN', 'MONITORING', 'RESOLVED', 'UNKNOWN');
CREATE TYPE "MeasurementType" AS ENUM ('LATENCY', 'PACKET_LOSS', 'JITTER', 'ROUTE_CHANGE', 'AVAILABILITY');
CREATE TYPE "ScoreType" AS ENUM ('CABLE_HEALTH', 'INTERNET_SMOOTHNESS');
CREATE TYPE "ScoreBand" AS ENUM ('GREEN', 'YELLOW', 'RED', 'UNKNOWN');
CREATE TYPE "SourceEntityType" AS ENUM ('CABLE', 'LANDING_POINT', 'COMPANY', 'CABLE_COMPANY_ROLE', 'INCIDENT', 'MEASUREMENT', 'HEALTH_SCORE');
CREATE TYPE "SourceType" AS ENUM ('OFFICIAL', 'INDUSTRY_REFERENCE', 'PUBLIC_DATASET', 'MOCK', 'INTERNAL_RULE');
CREATE TYPE "SourceConfidence" AS ENUM ('HIGH', 'MEDIUM', 'LOW');
CREATE TYPE "IngestionRunStatus" AS ENUM ('STARTED', 'SUCCESS', 'FAILED', 'PARTIAL');

CREATE TABLE "Cable" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "shortName" TEXT NOT NULL,
  "systemType" "SystemType" NOT NULL,
  "status" "CableStatus" NOT NULL,
  "taiwanRelated" BOOLEAN NOT NULL,
  "description" TEXT,
  "notes" TEXT,
  "routeSummary" TEXT,
  "capacityText" TEXT,
  "ownerNotes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Cable_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LandingPoint" (
  "id" TEXT NOT NULL,
  "cableId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "country" TEXT NOT NULL,
  "region" TEXT NOT NULL,
  "lat" DOUBLE PRECISION NOT NULL,
  "lng" DOUBLE PRECISION NOT NULL,
  "isTaiwan" BOOLEAN NOT NULL,
  "landingOrder" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LandingPoint_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Company" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "legalName" TEXT,
  "country" TEXT NOT NULL,
  "listedStatus" "ListedStatus" NOT NULL,
  "exchange" TEXT,
  "ticker" TEXT,
  "parentCompany" TEXT,
  "website" TEXT,
  "description" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CableCompanyRole" (
  "id" TEXT NOT NULL,
  "cableId" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "role" "CompanyRole" NOT NULL,
  "notes" TEXT,
  "sourceUrl" TEXT NOT NULL,
  "sourceLabel" TEXT NOT NULL,
  "sourceConfidence" "SourceConfidence" NOT NULL,
  "lastVerifiedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "CableCompanyRole_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Incident" (
  "id" TEXT NOT NULL,
  "cableId" TEXT,
  "title" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "incidentType" "IncidentType" NOT NULL,
  "severity" "Severity" NOT NULL,
  "status" "IncidentStatus" NOT NULL,
  "startedAt" TIMESTAMP(3) NOT NULL,
  "detectedAt" TIMESTAMP(3) NOT NULL,
  "resolvedAt" TIMESTAMP(3),
  "locationText" TEXT,
  "sourceUrl" TEXT NOT NULL,
  "sourceLabel" TEXT NOT NULL,
  "sourceConfidence" "SourceConfidence" NOT NULL,
  "rawPayload" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Incident_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Measurement" (
  "id" TEXT NOT NULL,
  "cableId" TEXT,
  "regionKey" TEXT NOT NULL,
  "targetName" TEXT NOT NULL,
  "measurementType" "MeasurementType" NOT NULL,
  "value" DOUBLE PRECISION NOT NULL,
  "unit" TEXT NOT NULL,
  "baselineValue" DOUBLE PRECISION,
  "deviationPct" DOUBLE PRECISION,
  "measuredAt" TIMESTAMP(3) NOT NULL,
  "sourceUrl" TEXT,
  "sourceLabel" TEXT NOT NULL,
  "sourceConfidence" "SourceConfidence" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Measurement_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "HealthScore" (
  "id" TEXT NOT NULL,
  "cableId" TEXT,
  "regionKey" TEXT NOT NULL,
  "scoreType" "ScoreType" NOT NULL,
  "score" INTEGER NOT NULL,
  "band" "ScoreBand" NOT NULL,
  "explanation" TEXT NOT NULL,
  "computedAt" TIMESTAMP(3) NOT NULL,
  "factors" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "HealthScore_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SourceRecord" (
  "id" TEXT NOT NULL,
  "entityType" "SourceEntityType" NOT NULL,
  "entityId" TEXT NOT NULL,
  "sourceUrl" TEXT NOT NULL,
  "sourceLabel" TEXT NOT NULL,
  "sourceType" "SourceType" NOT NULL,
  "sourceConfidence" "SourceConfidence" NOT NULL,
  "fetchedAt" TIMESTAMP(3) NOT NULL,
  "lastVerifiedAt" TIMESTAMP(3),
  "hash" TEXT,
  "rawExcerpt" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SourceRecord_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "IngestionRun" (
  "id" TEXT NOT NULL,
  "jobName" TEXT NOT NULL,
  "status" "IngestionRunStatus" NOT NULL,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "finishedAt" TIMESTAMP(3),
  "recordsCreated" INTEGER NOT NULL DEFAULT 0,
  "recordsUpdated" INTEGER NOT NULL DEFAULT 0,
  "recordsSkipped" INTEGER NOT NULL DEFAULT 0,
  "errorMessage" TEXT,
  "metadata" JSONB,
  CONSTRAINT "IngestionRun_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Cable_slug_key" ON "Cable"("slug");
CREATE INDEX "Cable_status_idx" ON "Cable"("status");
CREATE INDEX "Cable_taiwanRelated_status_idx" ON "Cable"("taiwanRelated", "status");
CREATE INDEX "LandingPoint_cableId_idx" ON "LandingPoint"("cableId");
CREATE INDEX "LandingPoint_country_idx" ON "LandingPoint"("country");
CREATE UNIQUE INDEX "Company_slug_key" ON "Company"("slug");
CREATE INDEX "Company_ticker_idx" ON "Company"("ticker");
CREATE INDEX "Company_listedStatus_idx" ON "Company"("listedStatus");
CREATE UNIQUE INDEX "CableCompanyRole_cableId_companyId_role_sourceUrl_key" ON "CableCompanyRole"("cableId", "companyId", "role", "sourceUrl");
CREATE INDEX "CableCompanyRole_cableId_role_idx" ON "CableCompanyRole"("cableId", "role");
CREATE INDEX "CableCompanyRole_companyId_role_idx" ON "CableCompanyRole"("companyId", "role");
CREATE INDEX "Incident_startedAt_idx" ON "Incident"("startedAt");
CREATE INDEX "Incident_status_idx" ON "Incident"("status");
CREATE INDEX "Incident_cableId_status_idx" ON "Incident"("cableId", "status");
CREATE INDEX "Measurement_regionKey_measurementType_measuredAt_idx" ON "Measurement"("regionKey", "measurementType", "measuredAt");
CREATE INDEX "Measurement_measuredAt_idx" ON "Measurement"("measuredAt");
CREATE INDEX "HealthScore_cableId_scoreType_computedAt_idx" ON "HealthScore"("cableId", "scoreType", "computedAt");
CREATE INDEX "HealthScore_regionKey_scoreType_computedAt_idx" ON "HealthScore"("regionKey", "scoreType", "computedAt");
CREATE INDEX "SourceRecord_entityType_entityId_idx" ON "SourceRecord"("entityType", "entityId");
CREATE INDEX "SourceRecord_sourceType_fetchedAt_idx" ON "SourceRecord"("sourceType", "fetchedAt");
CREATE INDEX "IngestionRun_jobName_startedAt_idx" ON "IngestionRun"("jobName", "startedAt");
CREATE INDEX "IngestionRun_status_idx" ON "IngestionRun"("status");

ALTER TABLE "LandingPoint"
  ADD CONSTRAINT "LandingPoint_cableId_fkey"
  FOREIGN KEY ("cableId") REFERENCES "Cable"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CableCompanyRole"
  ADD CONSTRAINT "CableCompanyRole_cableId_fkey"
  FOREIGN KEY ("cableId") REFERENCES "Cable"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CableCompanyRole"
  ADD CONSTRAINT "CableCompanyRole_companyId_fkey"
  FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Incident"
  ADD CONSTRAINT "Incident_cableId_fkey"
  FOREIGN KEY ("cableId") REFERENCES "Cable"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Measurement"
  ADD CONSTRAINT "Measurement_cableId_fkey"
  FOREIGN KEY ("cableId") REFERENCES "Cable"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "HealthScore"
  ADD CONSTRAINT "HealthScore_cableId_fkey"
  FOREIGN KEY ("cableId") REFERENCES "Cable"("id") ON DELETE SET NULL ON UPDATE CASCADE;

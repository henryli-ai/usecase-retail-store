import type { SourceEntityType } from "@/types/domain";
import type { CatalogCompanyRoleFixture } from "@/server/ingestion/adapters/types";

export interface CableCompanyRoleMappedRecord {
  cableSlug: string;
  companySlug: string;
  role: CatalogCompanyRoleFixture["role"];
  notes: string | null;
  sourceUrl: string;
  sourceLabel: string;
  sourceConfidence: CatalogCompanyRoleFixture["sourceConfidence"];
  lastVerifiedAt: Date;
  sourceRecord: {
    entityType: SourceEntityType;
    sourceUrl: string;
    sourceLabel: string;
    sourceType: "MOCK";
    sourceConfidence: CatalogCompanyRoleFixture["sourceConfidence"];
    fetchedAt: Date;
    lastVerifiedAt: Date;
    rawExcerpt: string;
  };
}

export function mapCableCompanyRoleFixture(
  cableSlug: string,
  relation: CatalogCompanyRoleFixture
): CableCompanyRoleMappedRecord {
  const lastVerifiedAt = new Date(relation.lastVerifiedAt);

  return {
    cableSlug,
    companySlug: relation.companySlug,
    role: relation.role,
    notes: relation.notes,
    sourceUrl: relation.sourceUrl,
    sourceLabel: relation.sourceLabel,
    sourceConfidence: relation.sourceConfidence,
    lastVerifiedAt,
    sourceRecord: {
      entityType: "CABLE_COMPANY_ROLE",
      sourceUrl: relation.sourceUrl,
      sourceLabel: relation.sourceLabel,
      sourceType: "MOCK",
      sourceConfidence: relation.sourceConfidence,
      fetchedAt: lastVerifiedAt,
      lastVerifiedAt,
      rawExcerpt: `${cableSlug}:${relation.companySlug}:${relation.role}`
    }
  };
}

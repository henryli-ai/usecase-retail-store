import { prisma } from "@/lib/prisma";
import { findCompanyBySlug, listCompanies } from "@/server/repositories/company-repository";
import { getMockCompanyDetail, getMockCompanyList } from "@/server/runtime/mock-data";
import { isMockDataRuntime } from "@/server/runtime/data-source";
import { mapIncident, mapSourceRecord } from "@/server/services/view-mappers";
import type { CompanyDetail, CompanyListItem, CompanyRole } from "@/types/domain";

type CompanyListFilters = {
  listedStatus?: string;
  exchange?: string;
  role?: string;
  cable?: string;
  region?: string;
  q?: string;
};

export async function getCompanyList(
  filters: CompanyListFilters
): Promise<CompanyListItem[]> {
  if (isMockDataRuntime()) {
    return getMockCompanyList(filters);
  }

  const companies = await listCompanies(filters);

  return companies.map((company) => ({
    id: company.id,
    slug: company.slug,
    name: company.name,
    legalName: company.legalName,
    country: company.country,
    listedStatus: company.listedStatus,
    exchange: company.exchange,
    ticker: company.ticker,
    website: company.website,
    cableCount: new Set(company.cableRoles.map((role) => role.cableId)).size,
    topRoles: Array.from(new Set(company.cableRoles.map((role) => role.role))).slice(0, 3)
  }));
}

export async function getCompanyDetail(slug: string): Promise<CompanyDetail | null> {
  if (isMockDataRuntime()) {
    return getMockCompanyDetail(slug);
  }

  const company = await findCompanyBySlug(slug);

  if (!company) {
    return null;
  }

  const relatedCableIds = Array.from(new Set(company.cableRoles.map((role) => role.cableId)));
  const [relatedIncidents, sources] = await Promise.all([
    prisma.incident.findMany({
      where: {
        cableId: { in: relatedCableIds }
      },
      include: { cable: true },
      orderBy: { startedAt: "desc" },
      take: 12
    }),
    prisma.sourceRecord.findMany({
      where: {
        entityId: {
          in: [company.id, ...company.cableRoles.map((role) => role.id)]
        }
      },
      orderBy: { fetchedAt: "desc" }
    })
  ]);

  const roleSummary = company.cableRoles.reduce<Record<CompanyRole, number>>(
    (acc, role) => {
      acc[role.role] = (acc[role.role] ?? 0) + 1;
      return acc;
    },
    {
      OWNER: 0,
      OPERATOR: 0,
      CONSORTIUM_MEMBER: 0,
      LANDING_PARTY: 0,
      MAINTENANCE_NOTICE_PUBLISHER: 0,
      INVESTOR: 0,
      OTHER: 0
    }
  );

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
    associatedCables: company.cableRoles.map((role) => ({
      id: role.id,
      cableId: role.cableId,
      cableSlug: role.cable.slug,
      cableName: role.cable.name,
      role: role.role,
      notes: role.notes,
      sourceUrl: role.sourceUrl,
      sourceLabel: role.sourceLabel,
      sourceConfidence: role.sourceConfidence,
      lastVerifiedAt: role.lastVerifiedAt.toISOString()
    })),
    roleSummary,
    relatedIncidents: relatedIncidents.map(mapIncident),
    sources: sources.map(mapSourceRecord)
  };
}

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function upsertCable(data: Prisma.CableUncheckedCreateInput) {
  const existing = await prisma.cable.findUnique({
    where: { slug: data.slug }
  });

  if (existing) {
    return prisma.cable.update({
      where: { id: existing.id },
      data
    });
  }

  return prisma.cable.create({ data });
}

export async function replaceLandingPoints(
  cableId: string,
  landingPoints: Prisma.LandingPointCreateManyInput[]
) {
  await prisma.landingPoint.deleteMany({ where: { cableId } });

  if (landingPoints.length === 0) {
    return;
  }

  await prisma.landingPoint.createMany({ data: landingPoints });
}

export async function upsertCableCompanyRole(
  data: Prisma.CableCompanyRoleUncheckedCreateInput
) {
  return prisma.cableCompanyRole.upsert({
    where: {
      cableId_companyId_role_sourceUrl: {
        cableId: data.cableId,
        companyId: data.companyId,
        role: data.role,
        sourceUrl: data.sourceUrl
      }
    },
    update: {
      notes: data.notes,
      sourceLabel: data.sourceLabel,
      sourceConfidence: data.sourceConfidence,
      lastVerifiedAt: data.lastVerifiedAt
    },
    create: data
  });
}

export async function listCables(filters: {
  taiwanRelated?: boolean;
  status?: string;
  company?: string;
  q?: string;
}) {
  return prisma.cable.findMany({
    where: {
      taiwanRelated: filters.taiwanRelated,
      status: filters.status as Prisma.EnumCableStatusFilter | undefined,
      OR: filters.q
        ? [
            { name: { contains: filters.q, mode: "insensitive" } },
            { shortName: { contains: filters.q, mode: "insensitive" } },
            { routeSummary: { contains: filters.q, mode: "insensitive" } }
          ]
        : undefined,
      companyRoles: filters.company
        ? {
            some: {
              company: {
                OR: [
                  { slug: { equals: filters.company, mode: "insensitive" } },
                  { name: { contains: filters.company, mode: "insensitive" } }
                ]
              }
            }
          }
        : undefined
    },
    include: {
      landingPoints: true,
      companyRoles: {
        include: { company: true }
      },
      healthScores: {
        orderBy: { computedAt: "desc" },
        take: 4
      }
    },
    orderBy: [{ taiwanRelated: "desc" }, { name: "asc" }]
  });
}

export async function getCableBySlug(slug: string) {
  return prisma.cable.findUnique({
    where: { slug },
    include: {
      landingPoints: {
        orderBy: { landingOrder: "asc" }
      },
      companyRoles: {
        include: { company: true },
        orderBy: [{ role: "asc" }, { company: { name: "asc" } }]
      },
      incidents: {
        orderBy: { startedAt: "desc" }
      },
      healthScores: {
        orderBy: { computedAt: "desc" },
        take: 10
      }
    }
  });
}

export async function countTaiwanRelatedCables() {
  return prisma.cable.count({
    where: { taiwanRelated: true }
  });
}

export async function listTaiwanCables() {
  return prisma.cable.findMany({
    where: { taiwanRelated: true },
    include: {
      landingPoints: true,
      companyRoles: {
        include: { company: true }
      }
    },
    orderBy: { name: "asc" }
  });
}

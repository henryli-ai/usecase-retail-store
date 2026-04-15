import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function upsertCompany(data: Prisma.CompanyUncheckedCreateInput) {
  const existing = await prisma.company.findUnique({
    where: { slug: data.slug }
  });

  if (existing) {
    return prisma.company.update({
      where: { id: existing.id },
      data
    });
  }

  return prisma.company.create({ data });
}

export async function findCompanyBySlug(slug: string) {
  return prisma.company.findUnique({
    where: { slug },
    include: {
      cableRoles: {
        include: {
          cable: true
        },
        orderBy: { cable: { name: "asc" } }
      }
    }
  });
}

export async function listCompanies(filters: {
  listedStatus?: string;
  exchange?: string;
  role?: string;
  cable?: string;
  region?: string;
  q?: string;
}) {
  return prisma.company.findMany({
    where: {
      listedStatus: filters.listedStatus as Prisma.EnumListedStatusFilter | undefined,
      exchange: filters.exchange
        ? { equals: filters.exchange, mode: "insensitive" }
        : undefined,
      OR: filters.q
        ? [
            { name: { contains: filters.q, mode: "insensitive" } },
            { ticker: { contains: filters.q, mode: "insensitive" } },
            { country: { contains: filters.q, mode: "insensitive" } }
          ]
        : undefined,
      cableRoles: {
        some: {
          role: filters.role as Prisma.EnumCompanyRoleFilter | undefined,
          cable: {
            slug: filters.cable
              ? { equals: filters.cable, mode: "insensitive" }
              : undefined,
            landingPoints: filters.region
              ? {
                  some: {
                    OR: [
                      { country: { equals: filters.region, mode: "insensitive" } },
                      { region: { contains: filters.region, mode: "insensitive" } }
                    ]
                  }
                }
              : undefined
          }
        }
      }
    },
    include: {
      cableRoles: {
        include: {
          cable: true
        }
      }
    },
    orderBy: [{ listedStatus: "asc" }, { name: "asc" }]
  });
}

export async function countListedCompanies() {
  return prisma.company.count({
    where: { listedStatus: "LISTED" }
  });
}

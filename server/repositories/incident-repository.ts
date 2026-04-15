import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function deleteAllIncidents() {
  return prisma.incident.deleteMany();
}

export async function createIncident(data: Prisma.IncidentUncheckedCreateInput) {
  return prisma.incident.create({ data });
}

export async function listIncidents(filters: {
  status?: string;
  severity?: string;
  cable?: string;
  incidentType?: string;
}) {
  return prisma.incident.findMany({
    where: {
      status: filters.status as Prisma.EnumIncidentStatusFilter | undefined,
      severity: filters.severity as Prisma.EnumSeverityFilter | undefined,
      incidentType: filters.incidentType as Prisma.EnumIncidentTypeFilter | undefined,
      cable: filters.cable
        ? {
            slug: { equals: filters.cable, mode: "insensitive" }
          }
        : undefined
    },
    include: {
      cable: true
    },
    orderBy: { startedAt: "desc" }
  });
}

export async function listActiveCableIncidents(cableId: string) {
  return prisma.incident.findMany({
    where: {
      cableId,
      status: { in: ["OPEN", "MONITORING"] }
    },
    orderBy: { startedAt: "desc" }
  });
}

export async function countActiveIncidents() {
  return prisma.incident.count({
    where: { status: { in: ["OPEN", "MONITORING"] } }
  });
}

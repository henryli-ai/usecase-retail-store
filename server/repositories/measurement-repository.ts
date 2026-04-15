import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function deleteAllMeasurements() {
  return prisma.measurement.deleteMany();
}

export async function createMeasurement(
  data: Prisma.MeasurementUncheckedCreateInput
) {
  return prisma.measurement.create({ data });
}

export async function listMeasurementsByRegion(regionKey?: string) {
  return prisma.measurement.findMany({
    where: {
      regionKey
    },
    orderBy: [{ regionKey: "asc" }, { measuredAt: "asc" }]
  });
}

export async function listLatestMeasurements() {
  return prisma.measurement.findMany({
    orderBy: { measuredAt: "desc" }
  });
}

import type { Prisma, SourceEntityType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function createSourceRecord(data: Prisma.SourceRecordCreateInput) {
  return prisma.sourceRecord.create({ data });
}

export async function upsertSourceRecord(
  entityType: SourceEntityType,
  entityId: string,
  sourceUrl: string,
  data: Omit<Prisma.SourceRecordUncheckedCreateInput, "entityType" | "entityId" | "sourceUrl">
) {
  const existing = await prisma.sourceRecord.findFirst({
    where: {
      entityType,
      entityId,
      sourceUrl
    }
  });

  if (existing) {
    return prisma.sourceRecord.update({
      where: { id: existing.id },
      data
    });
  }

  return prisma.sourceRecord.create({
    data: {
      entityType,
      entityId,
      sourceUrl,
      ...data
    }
  });
}

export async function deleteSourceRecordsForEntities(
  entityType: SourceEntityType,
  entityIds: string[]
) {
  if (entityIds.length === 0) {
    return { count: 0 };
  }

  return prisma.sourceRecord.deleteMany({
    where: {
      entityType,
      entityId: { in: entityIds }
    }
  });
}

export async function deleteSourceRecordsByEntityType(entityType: SourceEntityType) {
  return prisma.sourceRecord.deleteMany({
    where: { entityType }
  });
}

export async function listSourceRecords(filters: {
  entityType?: SourceEntityType;
  entityId?: string;
}) {
  return prisma.sourceRecord.findMany({
    where: {
      entityType: filters.entityType,
      entityId: filters.entityId
    },
    orderBy: { fetchedAt: "desc" }
  });
}

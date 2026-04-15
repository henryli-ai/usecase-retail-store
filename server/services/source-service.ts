import type { SourceEntityType } from "@/types/domain";
import { listSourceRecords } from "@/server/repositories/source-record-repository";
import { getMockSourceList } from "@/server/runtime/mock-data";
import { isMockDataRuntime } from "@/server/runtime/data-source";
import { mapSourceRecord } from "@/server/services/view-mappers";

type SourceFilters = {
  entityType?: SourceEntityType;
  entityId?: string;
};

export async function getSourceList(filters: SourceFilters) {
  if (isMockDataRuntime()) {
    return getMockSourceList(filters);
  }

  const sources = await listSourceRecords(filters);
  return sources.map(mapSourceRecord);
}

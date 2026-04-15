import { FilterBar } from "@/components/filter-bar";
import { SourceTraceList } from "@/components/source-trace-list";
import { getSourceList } from "@/server/services/source-service";
import type { SourceEntityType } from "@/types/domain";
import { sourceEntityTypes } from "@/types/domain";

export default async function SourcesPage({
  searchParams
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const filters = {
    entityType:
      typeof searchParams.entityType === "string" &&
      sourceEntityTypes.includes(searchParams.entityType as SourceEntityType)
        ? (searchParams.entityType as SourceEntityType)
        : undefined,
    entityId: typeof searchParams.entityId === "string" ? searchParams.entityId : undefined
  };

  const sources = await getSourceList(filters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Sources</h1>
        <p className="text-muted-foreground">
          Audit explorer for source URLs, source types, confidence, and verification timestamps.
        </p>
      </div>

      <FilterBar
        path="/sources"
        defaults={filters}
        fields={[
          {
            name: "entityType",
            label: "Entity type",
            type: "select",
            options: sourceEntityTypes.map((value) => ({ label: value, value }))
          },
          { name: "entityId", label: "Entity ID", placeholder: "Optional exact entity id" }
        ]}
      />

      <SourceTraceList sources={sources} />
    </div>
  );
}

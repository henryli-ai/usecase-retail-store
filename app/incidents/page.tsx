import { IncidentTimeline } from "@/components/incident-timeline";
import { FilterBar } from "@/components/filter-bar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { translateCodeLabel } from "@/lib/zh-tw";
import { getIncidentList } from "@/server/services/incident-service";
import { incidentStatuses, incidentTypes, severities } from "@/types/domain";

export default async function IncidentsPage({
  searchParams
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const tab = typeof searchParams.tab === "string" ? searchParams.tab : "active";
  const status =
    typeof searchParams.status === "string"
      ? searchParams.status
      : tab === "resolved"
        ? "RESOLVED"
        : undefined;

  const filters = {
    status,
    severity: typeof searchParams.severity === "string" ? searchParams.severity : undefined,
    cable: typeof searchParams.cable === "string" ? searchParams.cable : undefined,
    incidentType:
      typeof searchParams.incidentType === "string" ? searchParams.incidentType : undefined
  };

  const incidents = await getIncidentList(filters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">事件中心</h1>
        <p className="text-muted-foreground">
          檢視海纜事件與區域網路異常，並快速進入來源頁或對應海纜詳情。
        </p>
      </div>

      <Tabs value={tab}>
        <TabsList>
          <TabsTrigger value="active" asChild>
            <a href="/incidents?tab=active">進行中 / 監控中</a>
          </TabsTrigger>
          <TabsTrigger value="resolved" asChild>
            <a href="/incidents?tab=resolved&status=RESOLVED">已解決</a>
          </TabsTrigger>
        </TabsList>
        <TabsContent value={tab}>
          <FilterBar
            path="/incidents"
            defaults={{
              tab,
              status: filters.status,
              severity: filters.severity,
              cable: filters.cable,
              incidentType: filters.incidentType
            }}
            fields={[
              {
                name: "status",
                label: "狀態",
                type: "select",
                options: incidentStatuses.map((value) => ({
                  label: translateCodeLabel(value),
                  value
                }))
              },
              {
                name: "severity",
                label: "嚴重度",
                type: "select",
                options: severities.map((value) => ({
                  label: translateCodeLabel(value),
                  value
                }))
              },
              { name: "cable", label: "海纜", placeholder: "例如 apcn2、apg、tpe" },
              {
                name: "incidentType",
                label: "事件類型",
                type: "select",
                options: incidentTypes.map((value) => ({
                  label: translateCodeLabel(value),
                  value
                }))
              }
            ]}
          />
          <div className="mt-6">
            <IncidentTimeline incidents={incidents} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

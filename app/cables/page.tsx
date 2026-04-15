import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FilterBar } from "@/components/filter-bar";
import { EmptyState } from "@/components/empty-state";
import { ScoreBadge } from "@/components/score-badge";
import { StatusBadge } from "@/components/status-badge";
import { translateCodeLabel, translateRouteSummary } from "@/lib/zh-tw";
import { getCableList } from "@/server/services/cable-service";
import { cableStatuses } from "@/types/domain";

export default async function CablesPage({
  searchParams
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const filters = {
    taiwanRelated:
      searchParams.taiwanRelated === "true"
        ? true
        : searchParams.taiwanRelated === "false"
          ? false
          : undefined,
    status: typeof searchParams.status === "string" ? searchParams.status : undefined,
    company: typeof searchParams.company === "string" ? searchParams.company : undefined,
    q: typeof searchParams.q === "string" ? searchParams.q : undefined
  };

  const cables = await getCableList(filters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">海纜</h1>
        <p className="text-muted-foreground">
          檢視台灣相關海纜系統、目前狀態摘要與關聯公司數量。
        </p>
      </div>

      <FilterBar
        path="/cables"
        defaults={{
          status: filters.status,
          company: filters.company,
          q: filters.q,
          taiwanRelated:
            filters.taiwanRelated === undefined ? undefined : String(filters.taiwanRelated)
        }}
        fields={[
          {
            name: "q",
            label: "搜尋",
            placeholder: "APG、台灣海峽、跨太平洋"
          },
          {
            name: "status",
            label: "狀態",
            type: "select",
            options: cableStatuses.map((status) => ({
              label: translateCodeLabel(status),
              value: status
            }))
          },
          { name: "company", label: "公司", placeholder: "中華電信" },
          {
            name: "taiwanRelated",
            label: "是否台灣相關",
            type: "select",
            options: [
              { label: "是", value: "true" },
              { label: "否", value: "false" }
            ]
          }
        ]}
      />

      {cables.length === 0 ? (
        <EmptyState title="找不到海纜" description="請調整篩選條件後再試一次。" />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {cables.map((cable) => (
            <Card key={cable.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle>
                      <Link href={`/cables/${cable.slug}`}>{cable.name}</Link>
                    </CardTitle>
                    <CardDescription>{translateRouteSummary(cable.routeSummary)}</CardDescription>
                  </div>
                  <StatusBadge value={cable.status} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex flex-wrap gap-3">
                  <span>關聯公司：{cable.companyCount}</span>
                  <span>登陸點：{cable.landingPointCount}</span>
                  <span>{translateCodeLabel(cable.systemType)}</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {cable.cableHealth ? (
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">海纜健康度</span>
                      <ScoreBadge
                        score={cable.cableHealth.score}
                        band={cable.cableHealth.band}
                      />
                    </div>
                  ) : null}
                  {cable.internetSmoothness ? (
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">網路順暢度</span>
                      <ScoreBadge
                        score={cable.internetSmoothness.score}
                        band={cable.internetSmoothness.band}
                      />
                    </div>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

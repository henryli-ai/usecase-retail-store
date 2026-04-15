import Link from "next/link";
import { notFound } from "next/navigation";
import { CableCompanyTable } from "@/components/cable-company-table";
import { CableMap } from "@/components/cable-map";
import { IncidentTimeline } from "@/components/incident-timeline";
import { LandingPointList } from "@/components/landing-point-list";
import { MeasurementChart } from "@/components/measurement-chart";
import { ScoreBadge } from "@/components/score-badge";
import { ScoreExplanationPopover } from "@/components/score-explanation-popover";
import { SourceTraceList } from "@/components/source-trace-list";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { translateCodeLabel, translateNarrativeText, translateRouteSummary } from "@/lib/zh-tw";
import { getCableDetail } from "@/server/services/cable-service";

function buildAssociatedCompanies(cable: NonNullable<Awaited<ReturnType<typeof getCableDetail>>>) {
  const grouped = new Map<
    string,
    {
      companyId: string;
      companySlug: string;
      companyName: string;
      roles: string[];
      exchange: string | null;
      ticker: string | null;
    }
  >();

  for (const company of cable.companies) {
    const existing = grouped.get(company.companyId);

    if (existing) {
      if (!existing.roles.includes(company.role)) {
        existing.roles.push(company.role);
      }
      continue;
    }

    grouped.set(company.companyId, {
      companyId: company.companyId,
      companySlug: company.companySlug,
      companyName: company.companyName,
      roles: [company.role],
      exchange: company.exchange,
      ticker: company.ticker
    });
  }

  return Array.from(grouped.values()).sort((left, right) =>
    left.companyName.localeCompare(right.companyName)
  );
}

export default async function CableDetailPage({
  params
}: {
  params: { slug: string };
}) {
  const cable = await getCableDetail(params.slug);

  if (!cable) {
    notFound();
  }

  const associatedCompanies = buildAssociatedCompanies(cable);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">{cable.name}</h1>
          <p className="text-muted-foreground">
            {translateRouteSummary(cable.routeSummary) || "尚未提供路由摘要"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge value={cable.status} />
          <StatusBadge value={cable.systemType} />
        </div>
      </div>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>路由地圖</CardTitle>
            <CardDescription>點擊海纜路徑或登陸點，可查看關聯公司與電纜詳情。</CardDescription>
          </CardHeader>
          <CardContent>
            <CableMap
              cables={[
                {
                  id: cable.id,
                  slug: cable.slug,
                  name: cable.name,
                  status: cable.status,
                  landingPoints: cable.landingPoints,
                  associatedCompanies
                }
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>關聯公司與登陸概況</CardTitle>
            <CardDescription>先看主要關聯公司，再看這條海纜的登陸分布。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-3">
              {associatedCompanies.length > 0 ? (
                associatedCompanies.slice(0, 6).map((company) => (
                  <div
                    key={company.companyId}
                    className="rounded-xl border bg-white/70 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href={`/companies/${company.companySlug}`}
                        className="font-medium hover:text-blue-700 hover:underline"
                      >
                        {company.companyName}
                      </Link>
                      <span className="text-xs text-muted-foreground">
                        {company.exchange
                          ? `${company.exchange}${company.ticker ? ` ${company.ticker}` : ""}`
                          : "未公開"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {company.roles.map((role) => translateCodeLabel(role)).join("、")}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">目前沒有可顯示的關聯公司。</p>
              )}
            </div>

            <div className="border-t pt-4">
              <LandingPointList points={cable.landingPoints} />
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>海纜健康度</CardTitle>
            <CardDescription>依海纜狀態與進行中的事件計算。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {cable.scores
              .filter((score) => score.scoreType === "CABLE_HEALTH")
              .map((score) => (
                <div key={score.id} className="rounded-xl border bg-white/70 p-4">
                  <div className="flex items-center justify-between">
                    <ScoreBadge score={score.score} band={score.band} />
                    <ScoreExplanationPopover
                      explanation={translateNarrativeText(score.explanation)}
                      factors={score.factors}
                    />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {translateNarrativeText(score.explanation)}
                  </p>
                </div>
              ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>網路順暢度</CardTitle>
            <CardDescription>以這條海纜相關區域的使用者體感品質為主。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {cable.measurements.map((region) => (
              <div key={region.regionKey} className="rounded-xl border bg-white/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{region.label}</p>
                  {region.latestScore ? (
                    <ScoreBadge
                      score={region.latestScore.score}
                      band={region.latestScore.band}
                    />
                  ) : null}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {region.latestScore
                    ? translateNarrativeText(region.latestScore.explanation)
                    : "這個區域目前沒有可用的順暢度分數。"}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>完整關聯公司清單</CardTitle>
          <CardDescription>海纜與公司是多對多關係，每筆角色都保留來源與驗證資訊。</CardDescription>
        </CardHeader>
        <CardContent>
          <CableCompanyTable rows={cable.companies} />
        </CardContent>
      </Card>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>事件時間軸</CardTitle>
            <CardDescription>包含這條海纜本身與其相鄰區域事件。</CardDescription>
          </CardHeader>
          <CardContent>
            <IncidentTimeline incidents={cable.incidents} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>來源可追溯性</CardTitle>
            <CardDescription>顯示目錄、關聯、事件與評分的審計來源。</CardDescription>
          </CardHeader>
          <CardContent>
            <SourceTraceList sources={cable.sources} />
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>近期量測</CardTitle>
          <CardDescription>觀察相關區域的延遲趨勢。</CardDescription>
        </CardHeader>
        <CardContent>
          <MeasurementChart series={cable.measurements} />
        </CardContent>
      </Card>
    </div>
  );
}

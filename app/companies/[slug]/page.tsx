import { notFound } from "next/navigation";
import { CompanyCableTable } from "@/components/company-cable-table";
import { IncidentTimeline } from "@/components/incident-timeline";
import { SourceTraceList } from "@/components/source-trace-list";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCompanyDetail } from "@/server/services/company-service";

export default async function CompanyDetailPage({
  params
}: {
  params: { slug: string };
}) {
  const company = await getCompanyDetail(params.slug);

  if (!company) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{company.name}</h1>
        <p className="text-muted-foreground">
          {company.legalName ?? company.name} {company.exchange ? `· ${company.exchange}` : ""}
          {company.ticker ? ` ${company.ticker}` : ""}
        </p>
      </div>

      <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle>Company Profile</CardTitle>
            <CardDescription>Listed metadata and profile context.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex flex-wrap gap-2">
              <StatusBadge value={company.listedStatus} />
              <span className="inline-flex items-center rounded-full border bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                {company.country}
              </span>
            </div>
            <p>{company.description}</p>
            {company.website ? (
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className="text-blue-700 hover:underline"
              >
                {company.website}
              </a>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Role Distribution</CardTitle>
            <CardDescription>
              One company can appear in multiple roles across different cables.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {Object.entries(company.roleSummary).map(([role, count]) => (
              <div key={role} className="rounded-xl border bg-white/70 p-4">
                <div className="flex items-center justify-between">
                  <StatusBadge value={role} />
                  <span className="text-lg font-semibold">{count}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Associated Cables</CardTitle>
          <CardDescription>Role-backed cable affiliations and source links.</CardDescription>
        </CardHeader>
        <CardContent>
          <CompanyCableTable rows={company.associatedCables} />
        </CardContent>
      </Card>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Related Incidents</CardTitle>
            <CardDescription>
              Cable incidents surfaced through the company&apos;s associated systems.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <IncidentTimeline incidents={company.relatedIncidents} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Source Traceability</CardTitle>
            <CardDescription>
              Source records attached directly to the company profile.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SourceTraceList sources={company.sources} />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { FilterBar } from "@/components/filter-bar";
import { StatusBadge } from "@/components/status-badge";
import { getCompanyList } from "@/server/services/company-service";
import { companyRoles, listedStatuses } from "@/types/domain";

export default async function CompaniesPage({
  searchParams
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const filters = {
    listedStatus:
      typeof searchParams.listedStatus === "string" ? searchParams.listedStatus : undefined,
    exchange: typeof searchParams.exchange === "string" ? searchParams.exchange : undefined,
    role: typeof searchParams.role === "string" ? searchParams.role : undefined,
    cable: typeof searchParams.cable === "string" ? searchParams.cable : undefined,
    region: typeof searchParams.region === "string" ? searchParams.region : undefined,
    q: typeof searchParams.q === "string" ? searchParams.q : undefined
  };

  const companies = await getCompanyList(filters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Companies</h1>
        <p className="text-muted-foreground">
          Listed-company enrichment, cable affiliations, and role-level intelligence.
        </p>
      </div>

      <FilterBar
        path="/companies"
        defaults={filters}
        fields={[
          { name: "q", label: "Search", placeholder: "2412, Chunghwa, Japan" },
          {
            name: "listedStatus",
            label: "Listed status",
            type: "select",
            options: listedStatuses.map((status) => ({ label: status, value: status }))
          },
          { name: "exchange", label: "Exchange", placeholder: "TWSE, TSE, NASDAQ" },
          { name: "region", label: "Region", placeholder: "Taiwan, Japan, Singapore" },
          {
            name: "role",
            label: "Role",
            type: "select",
            options: companyRoles.map((role) => ({ label: role, value: role }))
          },
          { name: "cable", label: "Cable", placeholder: "apg, tpe, apricot" }
        ]}
      />

      {companies.length === 0 ? (
        <EmptyState title="No companies found" description="Try a wider search." />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {companies.map((company) => (
            <Card key={company.id}>
              <CardHeader>
                <CardTitle>
                  <Link href={`/companies/${company.slug}`}>{company.name}</Link>
                </CardTitle>
                <CardDescription>
                  {company.exchange ? `${company.exchange} ${company.ticker ?? ""}` : company.country}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex flex-wrap gap-2">
                  <StatusBadge value={company.listedStatus} />
                  {company.topRoles.map((role) => (
                    <StatusBadge key={role} value={role} />
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 text-muted-foreground">
                  <span>Country: {company.country}</span>
                  <span>Associated cables: {company.cableCount}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { translateCountryName, translateSourceLabel } from "@/lib/zh-tw";
import type { CableCompanyView } from "@/types/domain";

export function CableCompanyTable({ rows }: { rows: CableCompanyView[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>公司</TableHead>
          <TableHead>角色</TableHead>
          <TableHead>市場</TableHead>
          <TableHead>來源</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <div>
                <Link href={`/companies/${row.companySlug}`} className="font-medium">
                  {row.companyName}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {translateCountryName(row.country)}
                </p>
              </div>
            </TableCell>
            <TableCell>
              <StatusBadge value={row.role} />
            </TableCell>
            <TableCell>
              {row.exchange ? `${row.exchange} ${row.ticker ?? ""}`.trim() : row.listedStatus}
            </TableCell>
            <TableCell>
              <a
                href={row.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm"
              >
                {translateSourceLabel(row.sourceLabel)}
              </a>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateZh, translateSourceLabel } from "@/lib/zh-tw";
import type { CompanyCableAssociationView } from "@/types/domain";

export function CompanyCableTable({
  rows
}: {
  rows: CompanyCableAssociationView[];
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>海纜</TableHead>
          <TableHead>角色</TableHead>
          <TableHead>來源</TableHead>
          <TableHead>驗證日期</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <Link href={`/cables/${row.cableSlug}`} className="font-medium">
                {row.cableName}
              </Link>
            </TableCell>
            <TableCell>
              <StatusBadge value={row.role} />
            </TableCell>
            <TableCell>
              <a href={row.sourceUrl} target="_blank" rel="noreferrer">
                {translateSourceLabel(row.sourceLabel)}
              </a>
            </TableCell>
            <TableCell>{formatDateZh(row.lastVerifiedAt)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

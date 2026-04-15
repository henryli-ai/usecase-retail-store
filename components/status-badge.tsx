import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { translateCodeLabel } from "@/lib/zh-tw";

const colorMap: Record<string, string> = {
  ONLINE: "border-emerald-200 bg-emerald-50 text-emerald-800",
  GREEN: "border-emerald-200 bg-emerald-50 text-emerald-800",
  AFFECTED: "border-amber-200 bg-amber-50 text-amber-800",
  YELLOW: "border-amber-200 bg-amber-50 text-amber-800",
  OUTAGE: "border-red-200 bg-red-50 text-red-800",
  RED: "border-red-200 bg-red-50 text-red-800",
  PLANNED_MAINTENANCE: "border-blue-200 bg-blue-50 text-blue-800",
  OPEN: "border-red-200 bg-red-50 text-red-800",
  MONITORING: "border-amber-200 bg-amber-50 text-amber-800",
  RESOLVED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  LISTED: "border-blue-200 bg-blue-50 text-blue-800",
  OTC: "border-indigo-200 bg-indigo-50 text-indigo-800",
  PRIVATE: "border-slate-200 bg-slate-100 text-slate-800",
  GOVERNMENT: "border-cyan-200 bg-cyan-50 text-cyan-800",
  OWNER: "border-blue-200 bg-blue-50 text-blue-800",
  OPERATOR: "border-cyan-200 bg-cyan-50 text-cyan-800",
  CONSORTIUM_MEMBER: "border-violet-200 bg-violet-50 text-violet-800",
  LANDING_PARTY: "border-sky-200 bg-sky-50 text-sky-800",
  MAINTENANCE_NOTICE_PUBLISHER: "border-indigo-200 bg-indigo-50 text-indigo-800",
  INVESTOR: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-800",
  OTHER: "border-slate-200 bg-slate-100 text-slate-800",
  CABLE_FAULT: "border-red-200 bg-red-50 text-red-800",
  PARTIAL_FAULT: "border-amber-200 bg-amber-50 text-amber-800",
  POWER_ISSUE: "border-orange-200 bg-orange-50 text-orange-800",
  ROUTE_SHIFT: "border-blue-200 bg-blue-50 text-blue-800",
  LATENCY_SPIKE: "border-amber-200 bg-amber-50 text-amber-800",
  PACKET_LOSS: "border-red-200 bg-red-50 text-red-800",
  BGP_ANOMALY: "border-purple-200 bg-purple-50 text-purple-800",
  INFO: "border-slate-200 bg-slate-100 text-slate-800",
  LOW: "border-slate-200 bg-slate-100 text-slate-800",
  MEDIUM: "border-amber-200 bg-amber-50 text-amber-800",
  HIGH: "border-red-200 bg-red-50 text-red-800",
  CRITICAL: "border-red-300 bg-red-100 text-red-900",
  UNKNOWN: "border-slate-200 bg-slate-100 text-slate-700"
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <Badge className={cn("font-medium", colorMap[value] ?? colorMap.UNKNOWN)}>
      {translateCodeLabel(value)}
    </Badge>
  );
}

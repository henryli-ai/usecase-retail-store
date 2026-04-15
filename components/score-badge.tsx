import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { translateCodeLabel } from "@/lib/zh-tw";
import type { ScoreBand } from "@/types/domain";

const bandStyles: Record<ScoreBand, string> = {
  GREEN: "border-emerald-200 bg-emerald-50 text-emerald-800",
  YELLOW: "border-amber-200 bg-amber-50 text-amber-800",
  RED: "border-red-200 bg-red-50 text-red-800",
  UNKNOWN: "border-slate-200 bg-slate-100 text-slate-700"
};

export function ScoreBadge({
  score,
  band
}: {
  score: number;
  band: ScoreBand;
}) {
  return (
    <Badge className={cn("font-semibold", bandStyles[band])}>
      {score} 分 / {translateCodeLabel(band)}
    </Badge>
  );
}

import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  formatDateTimeZh,
  translateCodeLabel,
  translateNarrativeText,
  translateSourceLabel
} from "@/lib/zh-tw";
import type { SourceTrace } from "@/types/domain";

export function SourceTraceList({ sources }: { sources: SourceTrace[] }) {
  return (
    <div className="space-y-3">
      {sources.map((source) => (
        <div key={source.id} className="rounded-xl border bg-white/70 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-slate-200 bg-slate-100 text-slate-800">
              {translateCodeLabel(source.entityType)}
            </Badge>
            <Badge className="border-blue-200 bg-blue-50 text-blue-800">
              {translateCodeLabel(source.sourceType)}
            </Badge>
            <Badge className="border-slate-200 bg-slate-100 text-slate-800">
              {translateCodeLabel(source.sourceConfidence)}
            </Badge>
          </div>
          <p className="mt-3 font-medium">{translateSourceLabel(source.sourceLabel)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            驗證時間 {formatDateTimeZh(source.lastVerifiedAt ?? source.fetchedAt)}
          </p>
          {source.rawExcerpt ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {translateNarrativeText(source.rawExcerpt)}
            </p>
          ) : null}
          <a
            href={source.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-sm"
          >
            開啟來源 <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      ))}
    </div>
  );
}

import Link from "next/link";
import type { IncidentView } from "@/types/domain";
import { StatusBadge } from "@/components/status-badge";
import {
  formatDateTimeZh,
  translateCodeLabel,
  translateNarrativeText,
  translateSourceLabel
} from "@/lib/zh-tw";

export function IncidentTimeline({ incidents }: { incidents: IncidentView[] }) {
  return (
    <div className="space-y-4">
      {incidents.map((incident) => (
        <div
          key={incident.id}
          className="rounded-xl border bg-white/70 p-4 transition-colors hover:border-slate-300"
        >
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge value={incident.status} />
            <StatusBadge value={incident.severity} />
            <StatusBadge value={incident.incidentType} />
          </div>

          <a
            href={incident.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 block font-semibold hover:text-blue-700 hover:underline"
          >
            {translateNarrativeText(incident.title)}
          </a>

          <p className="mt-1 text-sm text-muted-foreground">
            {translateNarrativeText(incident.summary)}
          </p>

          {incident.cableSlug && incident.cableName ? (
            <p className="mt-2 text-xs text-muted-foreground">
              關聯海纜：
              <Link
                href={`/cables/${incident.cableSlug}`}
                className="ml-1 font-medium text-blue-700 hover:underline"
              >
                {incident.cableName}
              </Link>
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-3">
              <span>{formatDateTimeZh(incident.startedAt)}</span>
              <span>信心等級：{translateCodeLabel(incident.sourceConfidence)}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {incident.cableSlug ? (
                <Link
                  href={`/cables/${incident.cableSlug}`}
                  className="font-medium text-blue-700 hover:underline"
                >
                  查看電纜
                </Link>
              ) : null}
              <a
                href={incident.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-blue-700 hover:underline"
              >
                查看來源：{translateSourceLabel(incident.sourceLabel)}
              </a>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

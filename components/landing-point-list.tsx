import type { LandingPointView } from "@/types/domain";
import { translateCountryName } from "@/lib/zh-tw";

export function LandingPointList({ points }: { points: LandingPointView[] }) {
  return (
    <div className="space-y-3">
      {points.map((point) => (
        <div
          key={point.id}
          className="rounded-lg border bg-white/60 px-4 py-3 text-sm"
        >
          <div className="flex items-center justify-between">
            <p className="font-medium">{point.name}</p>
            <p className="text-xs text-muted-foreground">
              {point.lat.toFixed(2)}, {point.lng.toFixed(2)}
            </p>
          </div>
          <p className="text-muted-foreground">
            {point.region}, {translateCountryName(point.country)}
            {point.isTaiwan ? "（台灣）" : ""}
          </p>
        </div>
      ))}
    </div>
  );
}

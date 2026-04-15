"use client";

import dynamic from "next/dynamic";
import type { CableMapCable } from "@/components/cable-map-shared";

const CableMapClient = dynamic(
  () => import("@/components/cable-map-client").then((mod) => mod.CableMapClient),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-3">
        <div className="flex h-[420px] items-center justify-center rounded-2xl border bg-slate-50 text-sm text-muted-foreground">
          載入地圖中...
        </div>
      </div>
    )
  }
);

export function CableMap({ cables }: { cables: CableMapCable[] }) {
  return <CableMapClient cables={cables} />;
}

"use client";

import dynamic from "next/dynamic";
import type { FamilyMartStore } from "@/lib/familymart-demo-data";

const FamilyMartMapClient = dynamic(
  () => import("@/components/familymart-map-client").then((mod) => mod.FamilyMartMapClient),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] items-center justify-center rounded-2xl border bg-slate-50 text-sm text-slate-500">
        載入台灣門市地圖中...
      </div>
    )
  }
);

export function FamilyMartMap({ stores }: { stores: FamilyMartStore[] }) {
  return <FamilyMartMapClient stores={stores} />;
}

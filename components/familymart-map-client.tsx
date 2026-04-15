"use client";

import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import type { FamilyMartStore } from "@/lib/familymart-demo-data";

function getMarkerColor(priority: FamilyMartStore["priority"]) {
  if (priority === "立即關注") {
    return "#e11d48";
  }

  if (priority === "重點追蹤") {
    return "#d97706";
  }

  return "#059669";
}

export function FamilyMartMapClient({ stores }: { stores: FamilyMartStore[] }) {
  return (
    <div className="space-y-3">
      <div className="h-[420px] overflow-hidden rounded-2xl border">
        <MapContainer center={[23.7, 121]} zoom={7} scrollWheelZoom={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {stores.map((store) => {
            const color = getMarkerColor(store.priority);

            return (
              <CircleMarker
                key={store.id}
                center={[store.lat, store.lng]}
                radius={8}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.86,
                  weight: 2
                }}
              >
                <Popup>
                  <div className="min-w-[220px] space-y-3 text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">{store.name}</p>
                      <p className="text-xs text-slate-500">
                        {store.city}
                        {store.district} ・ {store.address}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-slate-50 p-2">
                        <p className="text-[11px] text-slate-500">評分</p>
                        <p className="font-semibold text-slate-900">
                          {store.rating.toFixed(1)} / {store.reviewCount} 則
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-2">
                        <p className="text-[11px] text-slate-500">會員滲透率</p>
                        <p className="font-semibold text-slate-900">{store.memberPenetration}%</p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-2">
                      <p className="text-[11px] text-slate-500">管理建議</p>
                      <p className="mt-1 text-slate-700">{store.action}</p>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
          立即關注
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
          重點追蹤
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
          穩定經營
        </span>
      </div>
    </div>
  );
}

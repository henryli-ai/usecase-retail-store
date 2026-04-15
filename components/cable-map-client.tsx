"use client";

import Link from "next/link";
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer
} from "react-leaflet";
import type { CableMapCable } from "@/components/cable-map-shared";
import { StatusBadge } from "@/components/status-badge";
import { translateCodeLabel } from "@/lib/zh-tw";

const colors: Record<string, string> = {
  ONLINE: "#1f7a5c",
  AFFECTED: "#c77d00",
  OUTAGE: "#b42318",
  PLANNED_MAINTENANCE: "#0f4c81",
  UNKNOWN: "#64748b"
};

function CablePopupContent({
  cable,
  pointName
}: {
  cable: CableMapCable;
  pointName?: string;
}) {
  const topCompanies = cable.associatedCompanies.slice(0, 4);
  const remainingCompanies = cable.associatedCompanies.length - topCompanies.length;

  return (
    <div className="min-w-[220px] space-y-3 text-sm">
      <div>
        <p className="font-semibold">{cable.name}</p>
        {pointName ? (
          <p className="text-xs text-slate-500">{pointName}</p>
        ) : (
          <p className="text-xs text-slate-500">點擊海纜路徑查看關聯公司與詳情</p>
        )}
      </div>

      <StatusBadge value={cable.status} />

      <div className="space-y-2">
        <p className="text-xs font-medium text-slate-500">關聯公司</p>
        {topCompanies.length > 0 ? (
          <div className="space-y-1.5">
            {topCompanies.map((company) => (
              <div key={company.companyId} className="rounded-lg border bg-slate-50 px-2 py-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Link
                    href={`/companies/${company.companySlug}`}
                    className="font-medium text-slate-900 hover:text-blue-700 hover:underline"
                  >
                    {company.companyName}
                  </Link>
                  <span className="text-xs text-slate-500">
                    {company.exchange
                      ? `${company.exchange}${company.ticker ? ` ${company.ticker}` : ""}`
                      : "未公開"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {company.roles.map((role) => translateCodeLabel(role)).join("、")}
                </p>
              </div>
            ))}
            {remainingCompanies > 0 ? (
              <p className="text-xs text-slate-500">另有 {remainingCompanies} 家相關公司</p>
            ) : null}
          </div>
        ) : (
          <p className="text-xs text-slate-500">目前沒有可顯示的關聯公司。</p>
        )}
      </div>

      <Link
        href={`/cables/${cable.slug}`}
        className="inline-flex items-center text-sm font-medium text-blue-700 hover:underline"
      >
        查看電纜詳情
      </Link>
    </div>
  );
}

export function CableMapClient({ cables }: { cables: CableMapCable[] }) {
  const defaultLat = Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LAT ?? 23.7);
  const defaultLng = Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LNG ?? 121);
  const defaultZoom = Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_ZOOM ?? 6);

  return (
    <div className="space-y-3">
      <div className="h-[420px] overflow-hidden rounded-2xl border">
        <MapContainer
          center={[defaultLat, defaultLng]}
          zoom={defaultZoom}
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {cables.map((cable) => (
            <div key={cable.id}>
              <Polyline
                pathOptions={{ color: colors[cable.status] ?? colors.UNKNOWN, weight: 4 }}
                positions={cable.landingPoints.map((point) => [point.lat, point.lng])}
              >
                <Popup>
                  <CablePopupContent cable={cable} />
                </Popup>
              </Polyline>
              {cable.landingPoints.map((point) => (
                <CircleMarker
                  key={point.id}
                  center={[point.lat, point.lng]}
                  radius={6}
                  pathOptions={{
                    color: colors[cable.status] ?? colors.UNKNOWN,
                    fillColor: colors[cable.status] ?? colors.UNKNOWN,
                    fillOpacity: 0.85
                  }}
                >
                  <Popup>
                    <CablePopupContent cable={cable} pointName={point.name} />
                  </Popup>
                </CircleMarker>
              ))}
            </div>
          ))}
        </MapContainer>
      </div>
      <p className="text-xs text-muted-foreground">
        點擊海纜路徑或登陸點，可查看關聯公司與電纜詳情。
      </p>
      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        {Object.entries(colors).map(([key, value]) => (
          <span key={key} className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: value }} />
            {translateCodeLabel(key)}
          </span>
        ))}
      </div>
    </div>
  );
}

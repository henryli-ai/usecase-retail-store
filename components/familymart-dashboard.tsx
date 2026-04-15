"use client";

import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { ArrowUpRight, MapPinned, Sparkles, Star, Users } from "lucide-react";
import { familyMartStores, type FamilyMartStore, type StorePriority } from "@/lib/familymart-demo-data";
import { FamilyMartMap } from "@/components/familymart-map";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const priorities: Array<StorePriority | "全部"> = [
  "全部",
  "立即關注",
  "重點追蹤",
  "穩定經營"
];

const regions = ["全部", ...new Set(familyMartStores.map((store) => store.region))];

function getPriorityClasses(priority: StorePriority) {
  if (priority === "立即關注") {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }

  if (priority === "重點追蹤") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  return "border-emerald-200 bg-emerald-50 text-emerald-700";
}

function buildAiSummary(stores: FamilyMartStore[]) {
  if (stores.length === 0) {
    return [
      "目前條件下沒有門市落入名單，代表門檻過高或篩選過窄，建議先放寬評分或評論數。",
      "展示時可先切回全部地區，讓部長看到全台門市熱點與高風險店分布。 "
    ];
  }

  const urgentStores = stores.filter((store) => store.priority === "立即關注");
  const lowestRating = [...stores].sort((left, right) => left.rating - right.rating)[0];
  const topGrowth = [...stores].sort((left, right) => right.memberGrowth - left.memberGrowth)[0];
  const bestMembership = [...stores].sort(
    (left, right) => right.memberPenetration - left.memberPenetration
  )[0];

  return [
    urgentStores.length > 0
      ? `本次篩選共有 ${urgentStores.length} 家門市屬於「立即關注」，建議優先派區經理處理 ${urgentStores
          .slice(0, 2)
          .map((store) => store.name)
          .join("、")}。`
      : "目前篩選名單沒有落入立即關注的門市，適合拿來展示穩定經營與複製成功案例。",
    `評分最低的是 ${lowestRating.name}（${lowestRating.rating.toFixed(
      1
    )} 分），建議先針對服務動線、缺貨率與尖峰排隊做改善。`,
    `會員成長最佳的是 ${topGrowth.name}（${topGrowth.memberGrowth >= 0 ? "+" : ""}${topGrowth.memberGrowth}%），可作為複製模板；會員滲透率最高的是 ${bestMembership.name}（${bestMembership.memberPenetration}%）。`
  ];
}

export function FamilyMartDashboard() {
  const [region, setRegion] = useState("全部");
  const [priority, setPriority] = useState<StorePriority | "全部">("全部");
  const [keyword, setKeyword] = useState("");
  const [ratingFloor, setRatingFloor] = useState("3.5");
  const [reviewFloor, setReviewFloor] = useState("50");

  const filteredStores = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    return familyMartStores.filter((store) => {
      const matchesRegion = region === "全部" || store.region === region;
      const matchesPriority = priority === "全部" || store.priority === priority;
      const matchesRating = store.rating >= Number(ratingFloor);
      const matchesReviews = store.reviewCount >= Number(reviewFloor);
      const matchesKeyword =
        normalizedKeyword.length === 0 ||
        `${store.name} ${store.city} ${store.district} ${store.address}`
          .toLowerCase()
          .includes(normalizedKeyword);

      return (
        matchesRegion &&
        matchesPriority &&
        matchesRating &&
        matchesReviews &&
        matchesKeyword
      );
    });
  }, [keyword, priority, ratingFloor, region, reviewFloor]);

  const summary = useMemo(() => {
    const stores = filteredStores;
    const totalStores = stores.length;
    const avgRating =
      totalStores === 0 ? 0 : stores.reduce((sum, store) => sum + store.rating, 0) / totalStores;
    const avgMemberPenetration =
      totalStores === 0
        ? 0
        : stores.reduce((sum, store) => sum + store.memberPenetration, 0) / totalStores;
    const atRiskStores = stores.filter((store) => store.priority === "立即關注").length;
    const avgGrowth =
      totalStores === 0
        ? 0
        : stores.reduce((sum, store) => sum + store.memberGrowth, 0) / totalStores;

    return { totalStores, avgRating, avgMemberPenetration, atRiskStores, avgGrowth };
  }, [filteredStores]);

  const regionCards = useMemo(() => {
    return regions
      .filter((item): item is Exclude<(typeof regions)[number], "全部"> => item !== "全部")
      .map((currentRegion) => {
        const stores = familyMartStores.filter((store) => store.region === currentRegion);
        const urgentCount = stores.filter((store) => store.priority === "立即關注").length;
        const avgRating =
          stores.reduce((sum, store) => sum + store.rating, 0) / Math.max(stores.length, 1);

        return {
          region: currentRegion,
          stores: stores.length,
          urgentCount,
          avgRating
        };
      });
  }, []);

  const aiSummary = useMemo(() => buildAiSummary(filteredStores), [filteredStores]);

  return (
    <div className="space-y-6">
      <section className="grid gap-6 lg:grid-cols-[1.35fr_0.9fr]">
        <Card className="overflow-hidden border-0 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_30%),linear-gradient(135deg,_#0f172a_0%,_#0f766e_55%,_#0369a1_100%)] text-white shadow-xl shadow-sky-100/80">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl space-y-4">
                <span className="inline-flex w-fit items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium tracking-[0.2em] text-white/90">
                  FAMILYMART MEMBER OPERATIONS
                </span>
                <div className="space-y-3">
                  <h2 className="text-3xl font-semibold leading-tight md:text-4xl">
                    部長可直接操作的全台門市經營看板
                  </h2>
                  <p className="max-w-xl text-sm leading-6 text-white/80 md:text-base">
                    以展示情境快速建立：整合門市地點、Google 評分、會員滲透率、會員成長與
                    App 訂單量，讓現場能即時篩選出需要深入管理的店。
                  </p>
                </div>
              </div>

              <div className="grid gap-3 rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <div className="flex items-center gap-2 text-sm text-white/80">
                  <MapPinned className="h-4 w-4" />
                  全台展示門市
                </div>
                <p className="text-4xl font-semibold">{familyMartStores.length}</p>
                <p className="text-sm text-white/75">可擴充成串接 POS、CRM、評論平台與會員資料</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-sky-100 bg-white/90">
          <CardHeader>
            <CardTitle>展示亮點</CardTitle>
            <CardDescription>適合現場 demo ChatGPT Enterprise 的速度與可操作性</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-600">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="font-medium text-slate-900">1. 部長能手動篩選重點門市</p>
              <p className="mt-1">可依地區、評分門檻、評論數與優先級快速縮小管理名單。</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="font-medium text-slate-900">2. AI 直接生成管理摘要</p>
              <p className="mt-1">不只看數據，還能把篩選結果轉成簡明的管理優先順序與建議動作。</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="font-medium text-slate-900">3. 地圖同步標示全台門市</p>
              <p className="mt-1">可一眼看出北中南東熱點與高風險店的位置，方便現場討論區域策略。</p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={<MapPinned className="h-5 w-5" />}
          label="符合條件門市"
          value={`${summary.totalStores} 家`}
          note="依目前篩選條件動態更新"
        />
        <MetricCard
          icon={<Star className="h-5 w-5" />}
          label="平均門市評分"
          value={summary.avgRating.toFixed(2)}
          note="綜合 Google 評分表現"
        />
        <MetricCard
          icon={<Users className="h-5 w-5" />}
          label="平均會員滲透率"
          value={`${summary.avgMemberPenetration.toFixed(1)}%`}
          note="有消費且已綁定會員之比率"
        />
        <MetricCard
          icon={<ArrowUpRight className="h-5 w-5" />}
          label="平均會員成長"
          value={`${summary.avgGrowth.toFixed(1)}%`}
          note={`${summary.atRiskStores} 家需立即關注`}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <Card>
          <CardHeader>
            <CardTitle>管理篩選器</CardTitle>
            <CardDescription>部長可以在會議中直接調整條件，立刻鎖定要下鑽的店</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <FilterField label="地區">
                <select
                  value={region}
                  onChange={(event) => setRegion(event.target.value)}
                  className="h-10 w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none ring-0"
                >
                  {regions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </FilterField>

              <FilterField label="管理優先級">
                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value as StorePriority | "全部")}
                  className="h-10 w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none ring-0"
                >
                  {priorities.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </FilterField>

              <FilterField label="最低評分">
                <Input
                  type="number"
                  min="1"
                  max="5"
                  step="0.1"
                  value={ratingFloor}
                  onChange={(event) => setRatingFloor(event.target.value)}
                />
              </FilterField>

              <FilterField label="最低評論數">
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={reviewFloor}
                  onChange={(event) => setReviewFloor(event.target.value)}
                />
              </FilterField>
            </div>

            <FilterField label="關鍵字搜尋">
              <Input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="可搜尋門市名稱、城市、行政區或地址"
              />
            </FilterField>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setRegion("全部");
                  setPriority("全部");
                  setKeyword("");
                  setRatingFloor("3.5");
                  setReviewFloor("50");
                }}
              >
                清除條件
              </Button>
              <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-2 text-xs text-sky-700">
                建議展示流程：先切北區，再選「立即關注」，最後把評論數拉高
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>區域熱點總覽</CardTitle>
            <CardDescription>快速看哪一區門市多、哪一區需要優先介入</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {regionCards.map((item) => (
              <button
                key={item.region}
                type="button"
                onClick={() => setRegion(item.region)}
                className={cn(
                  "rounded-3xl border p-5 text-left transition-all",
                  region === item.region
                    ? "border-sky-300 bg-sky-50 shadow-sm"
                    : "border-slate-200 bg-white hover:border-sky-200 hover:bg-slate-50"
                )}
              >
                <div className="flex items-center justify-between">
                  <p className="text-lg font-semibold text-slate-900">{item.region}</p>
                  <span className="text-sm text-slate-500">{item.stores} 家</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">平均評分</p>
                    <p className="mt-1 text-xl font-semibold text-slate-900">
                      {item.avgRating.toFixed(1)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">立即關注</p>
                    <p className="mt-1 text-xl font-semibold text-rose-600">
                      {item.urgentCount} 家
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="border-sky-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-sky-600" />
              AI 建議摘要
            </CardTitle>
            <CardDescription>把篩選後的門市清單即時轉成部長可直接拿來說的管理建議</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {aiSummary.map((item) => (
              <div key={item} className="rounded-3xl border border-sky-100 bg-sky-50/70 p-4 text-sm leading-6 text-slate-700">
                {item}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>台灣門市地圖視覺化</CardTitle>
            <CardDescription>將目前篩選的門市直接標在地圖上，快速辨識區域熱點與高風險店</CardDescription>
          </CardHeader>
          <CardContent>
            <FamilyMartMap stores={filteredStores} />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>門市名單與評分資訊</CardTitle>
            <CardDescription>列出全台展示門市，並把地點與經營數據放在同一張表</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>門市</TableHead>
                  <TableHead>地點</TableHead>
                  <TableHead>評分 / 評論</TableHead>
                  <TableHead>會員滲透率</TableHead>
                  <TableHead>會員成長</TableHead>
                  <TableHead>優先級</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStores.map((store) => (
                  <TableRow key={store.id} className="hover:bg-slate-50/80">
                    <TableCell>
                      <div>
                        <p className="font-medium text-slate-900">{store.name}</p>
                        <p className="text-xs text-slate-500">{store.id}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-slate-900">
                          {store.city} {store.district}
                        </p>
                        <p className="text-xs text-slate-500">{store.address}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-slate-900">{store.rating.toFixed(1)}</p>
                        <p className="text-xs text-slate-500">{store.reviewCount} 則評論</p>
                      </div>
                    </TableCell>
                    <TableCell>{store.memberPenetration}%</TableCell>
                    <TableCell className={store.memberGrowth >= 0 ? "text-emerald-700" : "text-rose-600"}>
                      {store.memberGrowth >= 0 ? "+" : ""}
                      {store.memberGrowth}%
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-3 py-1 text-xs font-medium",
                          getPriorityClasses(store.priority)
                        )}
                      >
                        {store.priority}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {filteredStores.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                目前沒有符合條件的門市，請調整篩選條件。
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>優先管理建議</CardTitle>
            <CardDescription>把數據轉成部長可現場決策的行動清單</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredStores.slice(0, 6).map((store) => (
              <div key={store.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{store.name}</p>
                    <p className="text-xs text-slate-500">
                      {store.city}
                      {store.district} ・ 月營收 {store.monthlyRevenueWan} 萬
                    </p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex rounded-full border px-3 py-1 text-xs font-medium",
                      getPriorityClasses(store.priority)
                    )}
                  >
                    {store.priority}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                  <MiniStat label="評分" value={store.rating.toFixed(1)} />
                  <MiniStat label="會員滲透" value={`${store.memberPenetration}%`} />
                  <MiniStat label="App 訂單/日" value={`${store.appOrdersPerDay}`} />
                </div>

                <p className="mt-4 text-sm leading-6 text-slate-600">{store.action}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  note
}: {
  icon: ReactNode;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <Card className="border-slate-200">
      <CardContent className="flex items-start justify-between p-5">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
          <p className="mt-2 text-xs text-slate-500">{note}</p>
        </div>
        <div className="rounded-2xl bg-sky-50 p-3 text-sky-700">{icon}</div>
      </CardContent>
    </Card>
  );
}

function FilterField({
  label,
  children
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="space-y-2 text-sm font-medium text-slate-700">
      <span>{label}</span>
      {children}
    </label>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-900">{value}</p>
    </div>
  );
}

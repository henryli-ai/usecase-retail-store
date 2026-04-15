const codeLabelMap: Record<string, string> = {
  ONLINE: "正常",
  AFFECTED: "受影響",
  OUTAGE: "中斷",
  PLANNED_MAINTENANCE: "計畫維護",
  UNKNOWN: "未知",
  GREEN: "綠燈",
  YELLOW: "黃燈",
  RED: "紅燈",
  OPEN: "處理中",
  MONITORING: "監控中",
  RESOLVED: "已解決",
  LISTED: "上市",
  OTC: "上櫃",
  PRIVATE: "民營",
  GOVERNMENT: "政府",
  OWNER: "擁有者",
  OPERATOR: "營運方",
  CONSORTIUM_MEMBER: "聯盟成員",
  LANDING_PARTY: "登陸方",
  MAINTENANCE_NOTICE_PUBLISHER: "維護公告發布方",
  INVESTOR: "投資方",
  OTHER: "其他",
  CABLE_FAULT: "海纜故障",
  PARTIAL_FAULT: "部分故障",
  POWER_ISSUE: "供電影響",
  ROUTE_SHIFT: "路由切換",
  LATENCY_SPIKE: "延遲飆升",
  PACKET_LOSS: "封包遺失",
  BGP_ANOMALY: "BGP 異常",
  INFO: "資訊",
  LOW: "低",
  MEDIUM: "中",
  HIGH: "高",
  CRITICAL: "重大",
  LATENCY: "延遲",
  JITTER: "抖動",
  ROUTE_CHANGE: "路由變化",
  AVAILABILITY: "可用性",
  CABLE_HEALTH: "海纜健康度",
  INTERNET_SMOOTHNESS: "網路順暢度",
  OFFICIAL: "官方",
  INDUSTRY_REFERENCE: "產業參考",
  PUBLIC_DATASET: "公開資料集",
  MOCK: "模擬資料",
  INTERNAL_RULE: "內部規則",
  CABLE: "海纜",
  LANDING_POINT: "登陸點",
  COMPANY: "公司",
  CABLE_COMPANY_ROLE: "海纜公司關係",
  INCIDENT: "事件",
  MEASUREMENT: "量測",
  HEALTH_SCORE: "健康分數",
  INTERNATIONAL: "國際",
  DOMESTIC: "國內"
};

const countryLabelMap: Record<string, string> = {
  Taiwan: "台灣",
  Japan: "日本",
  Singapore: "新加坡",
  "South Korea": "韓國",
  China: "中國",
  "Hong Kong": "香港",
  "United States": "美國",
  Australia: "澳洲",
  Guam: "關島",
  Philippines: "菲律賓",
  Malaysia: "馬來西亞"
};

const sourceLabelMap: Record<string, string> = {
  "MOCK Cable Catalog": "模擬海纜目錄",
  "MOCK Investment Register": "模擬投資名錄",
  "MOCK Taiwan Market Note": "模擬台灣市場註記",
  "MOCK Project Brief": "模擬專案簡報",
  "MOCK Domestic Registry": "模擬國內登錄資料",
  "MOCK MODA Incident Feed": "模擬數位發展部事件通報",
  "MOCK MODA Telemetry Feed": "模擬數位發展部遙測資料",
  "MOCK Operator Maintenance Bulletin": "模擬業者維護公告",
  "MOCK Routing Alert Feed": "模擬路由告警資料",
  "MOCK Company Enrichment Adapter": "模擬公司資料補全介接器",
  "MOCK Network Metrics Adapter": "模擬網路量測介接器",
  "Deterministic Rule Engine": "決定式規則引擎"
};

const narrativeTextMap: Record<string, string> = {
  "Taiwan incumbent telecom operator and a frequent landing party in Taiwan-related submarine cable systems.":
    "台灣既有電信業者，亦是多條台灣相關海纜系統中常見的登陸方。",
  "Taiwan mobile and fixed network operator with cable investments and landing participation in selected systems.":
    "台灣行動與固網業者，於部分海纜系統中兼具投資與登陸參與角色。",
  "Taiwan telecom operator participating in strategic international cable systems.":
    "參與多條關鍵國際海纜系統的台灣電信業者。",
  "Japanese telecommunications and technology company participating in regional cable consortia.":
    "參與區域海纜聯盟的日本電信與科技公司。",
  "Regional operator with stakes across multiple Asia-Pacific cable systems.":
    "在多條亞太海纜系統中持有權益的區域營運商。",
  "South Korean network operator active in regional network partnerships.":
    "活躍於區域網路合作的韓國網路營運商。",
  "Global carrier and enterprise connectivity provider.":
    "全球電信業者與企業連線服務供應商。",
  "Hyperscaler and investor in newer trans-Pacific and intra-Asia cable systems.":
    "投資新一代跨太平洋與亞洲區內海纜系統的超大型雲端業者。",
  "Technology company investing in high-capacity subsea systems.":
    "投資高容量海底系統的科技公司。",
  "Australian telecom provider with participation in Asia-Pacific cable projects.":
    "參與亞太海纜專案的澳洲電信服務商。",
  "Japanese telecom group with ownership and consortium roles in international cable systems.":
    "在多條國際海纜系統中同時具備持有與聯盟角色的日本電信集團。",
  "APCN2 Taiwan segment fault under investigation": "APCN2 台灣段故障調查中",
  "Operators are working around a cable fault affecting the Taiwan-linked segment, with regional rerouting in progress.":
    "營運單位正處理影響台灣關聯段的海纜故障，並持續進行區域流量改道。",
  "APG partial fault with constrained capacity": "APG 部分故障導致容量受限",
  "A partial fault is reducing headroom on APG and driving alternative routing via healthy regional systems.":
    "APG 出現部分故障，造成可用容量下降，流量正透過其他健康的區域系統改道。",
  "TSE-1 route shift after stability warning": "TSE-1 穩定性告警後發生路由切換",
  "Traffic has shifted off TSE-1 following stability concerns, increasing dependency on alternate Taiwan exits.":
    "因穩定性疑慮，流量已自 TSE-1 切離，並提高對其他台灣出口路徑的依賴。",
  "Taiwan to Hong Kong latency spike": "台灣至香港延遲飆升",
  "Regional performance telemetry shows latency above baseline without a confirmed single-cable root cause.":
    "區域效能遙測顯示延遲高於基準，但尚未確認可歸因於單一海纜。",
  "Taiwan to Singapore packet loss burst": "台灣至新加坡封包遺失突增",
  "Packet loss exceeded alert thresholds on traffic toward Singapore; operators are observing but have not linked it to one specific cable.":
    "往新加坡方向的流量封包遺失率超過告警門檻；營運單位持續觀察中，尚未指向單一特定海纜。",
  "Apricot planned maintenance window": "Apricot 計畫維護時段",
  "Planned maintenance is narrowing available capacity on Apricot during the maintenance window.":
    "Apricot 在維護窗口期間的可用容量縮減中。",
  "NCP power issue resolved": "NCP 供電問題已排除",
  "A transient power issue was resolved with no sustained service impact reported in Taiwan.":
    "短暫供電問題已解除，台灣側未回報持續性的服務影響。",
  "SJC2 packet loss anomaly resolved": "SJC2 封包遺失異常已恢復",
  "Short-duration packet loss affected one regional path before traffic stabilized.":
    "單一路徑曾出現短時間封包遺失，之後流量已恢復穩定。",
  "TPE BGP anomaly resolved": "TPE BGP 異常已恢復",
  "Routing instability on a trans-Pacific path has been resolved and performance returned to baseline.":
    "跨太平洋路徑上的路由不穩定已排除，效能已回到基準水準。",
  "Taiwan to Japan route change normalized": "台灣至日本路由變更已恢復正常",
  "A route change event observed on the Taiwan-to-Japan corridor has normalized after traffic engineering updates.":
    "台灣至日本走廊曾觀測到路由變更事件，經流量工程調整後已恢復正常。",
  "Cable condition is impacted by ": "海纜狀態受以下因素影響：",
  "No active cable-condition penalties are currently applied.": "目前沒有套用中的海纜狀態扣分因素。",
  "Internet smoothness reflects ": "網路順暢度受以下因素影響：",
  "Internet smoothness is stable for tw-jp.": "台灣至日本的網路順暢度維持穩定。",
  "Internet smoothness is stable for tw-sg.": "台灣至新加坡的網路順暢度維持穩定。",
  "Internet smoothness is stable for tw-hk.": "台灣至香港的網路順暢度維持穩定。",
  "Internet smoothness is stable for tw-usw.": "台灣至美國西岸的網路順暢度維持穩定。"
};

const routeTextMap: Record<string, string> = {
  "Taiwan -> Japan": "台灣 → 日本",
  "Taiwan -> Singapore": "台灣 → 新加坡",
  "Taiwan -> Hong Kong": "台灣 → 香港",
  "Taiwan -> US West": "台灣 → 美國西岸",
  "Taiwan -> China -> Korea -> Japan": "台灣 → 中國 → 韓國 → 日本",
  "Taiwan -> Hong Kong -> Philippines -> Malaysia -> Singapore":
    "台灣 → 香港 → 菲律賓 → 馬來西亞 → 新加坡",
  "Taiwan -> China -> Korea -> US West": "台灣 → 中國 → 韓國 → 美國西岸",
  "Taiwan -> Korea -> Japan -> US West": "台灣 → 韓國 → 日本 → 美國西岸",
  "Taiwan -> Fujian": "台灣 → 福建",
  "Taiwan -> Japan span": "台灣 → 日本區段",
  "Taiwan -> Japan -> Guam -> Singapore": "台灣 → 日本 → 關島 → 新加坡",
  "Taiwan -> Hong Kong -> Singapore -> Japan": "台灣 → 香港 → 新加坡 → 日本",
  "Taiwan -> Singapore -> Indonesia": "台灣 → 新加坡 → 印尼",
  "Taiwan -> Japan -> US West": "台灣 → 日本 → 美國西岸",
  "Taipei -> Hualien -> Kaohsiung": "台北 → 花蓮 → 高雄",
  "Taoyuan -> Tainan -> Pingtung": "桃園 → 台南 → 屏東",
  "Taiwan Strait": "台灣海峽",
  "Taiwan -> Hong Kong corridor": "台灣 → 香港走廊",
  "East of Taiwan landing corridor": "台灣登陸走廊以東",
  "Southbound segment toward Hong Kong": "往香港方向的南向區段",
  "Pacific repeater chain": "太平洋中繼器鏈路"
};

const replacementPairs: Array<[string, string]> = [
  ["Taiwan", "台灣"],
  ["Japan", "日本"],
  ["Singapore", "新加坡"],
  ["Hong Kong", "香港"],
  ["US West", "美國西岸"],
  ["United States", "美國"],
  ["South Korea", "韓國"],
  ["China", "中國"],
  ["Korea", "韓國"],
  ["Fujian", "福建"],
  ["Guam", "關島"],
  ["Philippines", "菲律賓"],
  ["Malaysia", "馬來西亞"],
  ["Taiwan Strait", "台灣海峽"],
  [" -> ", " → "]
];

function replaceCommonTerms(value: string) {
  return replacementPairs.reduce(
    (current, [from, to]) => current.replaceAll(from, to),
    value
  );
}

export function translateCodeLabel(value: string) {
  return codeLabelMap[value] ?? value;
}

export function translateCountryName(value: string) {
  return countryLabelMap[value] ?? value;
}

export function translateSourceLabel(value: string) {
  return sourceLabelMap[value] ?? value;
}

export function translateRouteSummary(value: string | null | undefined) {
  if (!value) {
    return value ?? "";
  }

  return routeTextMap[value] ?? replaceCommonTerms(value);
}

export function translateNarrativeText(value: string | null | undefined) {
  if (!value) {
    return value ?? "";
  }

  return (
    narrativeTextMap[value] ??
    sourceLabelMap[value] ??
    routeTextMap[value] ??
    replaceCommonTerms(value)
  );
}

export function formatDateTimeZh(value: string | Date) {
  return new Date(value).toLocaleString("zh-TW", { hour12: false });
}

export function formatDateZh(value: string | Date) {
  return new Date(value).toLocaleDateString("zh-TW");
}

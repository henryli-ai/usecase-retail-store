import { GET } from "@/app/api/dashboard/summary/route";

vi.mock("@/server/services/dashboard-service", () => ({
  getDashboardSummary: vi.fn().mockResolvedValue({
    totalTaiwanRelatedCables: 10,
    activeIncidents: 5,
    listedCompaniesCount: 8,
    avgCableHealth: 71,
    avgInternetSmoothness: 79,
    lastUpdatedAt: "2026-04-10T00:30:00.000Z"
  })
}));

describe("/api/dashboard/summary", () => {
  it("returns the summary payload", async () => {
    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.data.totalTaiwanRelatedCables).toBe(10);
  });
});

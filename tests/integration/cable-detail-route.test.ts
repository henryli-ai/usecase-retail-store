import { GET } from "@/app/api/cables/[slug]/route";

vi.mock("@/server/services/cable-service", () => ({
  getCableDetail: vi.fn().mockResolvedValue({
    id: "c1",
    slug: "apg",
    name: "Asia Pacific Gateway",
    shortName: "APG",
    status: "AFFECTED",
    systemType: "INTERNATIONAL",
    taiwanRelated: true,
    description: null,
    notes: null,
    routeSummary: "Taiwan -> Hong Kong -> Singapore",
    capacityText: null,
    ownerNotes: null,
    landingPoints: [],
    companies: [],
    incidents: [],
    scores: [],
    measurements: [],
    sources: []
  })
}));

describe("/api/cables/[slug]", () => {
  it("returns cable detail by slug", async () => {
    const response = await GET(new Request("http://localhost/api/cables/apg"), {
      params: { slug: "apg" }
    });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data.slug).toBe("apg");
  });
});

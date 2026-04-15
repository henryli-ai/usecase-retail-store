import { computeCableHealthScore } from "@/server/domain/scoring/cable-health-score";

describe("computeCableHealthScore", () => {
  it("applies stacked penalties for active incidents", () => {
    const result = computeCableHealthScore({
      cableStatus: "AFFECTED",
      computedAt: new Date("2026-04-10T00:30:00.000Z"),
      incidents: [
        {
          title: "Major fault",
          severity: "HIGH",
          status: "OPEN",
          incidentType: "CABLE_FAULT",
          startedAt: new Date("2026-04-08T00:00:00.000Z"),
          sourceConfidence: "HIGH"
        },
        {
          title: "Planned work",
          severity: "LOW",
          status: "OPEN",
          incidentType: "PLANNED_MAINTENANCE",
          startedAt: new Date("2026-04-10T00:00:00.000Z"),
          sourceConfidence: "MEDIUM"
        }
      ]
    });

    expect(result.score).toBe(50);
    expect(result.band).toBe("YELLOW");
    expect(result.explanation).toContain("Major fault");
  });
});

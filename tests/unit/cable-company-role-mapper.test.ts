import { mapCableCompanyRoleFixture } from "@/server/domain/cable-company-role-mapper";

describe("mapCableCompanyRoleFixture", () => {
  it("preserves role metadata and source traceability", () => {
    const result = mapCableCompanyRoleFixture("apg", {
      companySlug: "chunghwa-telecom",
      role: "LANDING_PARTY",
      notes: "Test role",
      sourceUrl: "https://example.com",
      sourceLabel: "Fixture",
      sourceConfidence: "HIGH",
      lastVerifiedAt: "2026-04-10T00:00:00.000Z"
    });

    expect(result.cableSlug).toBe("apg");
    expect(result.companySlug).toBe("chunghwa-telecom");
    expect(result.sourceRecord.entityType).toBe("CABLE_COMPANY_ROLE");
    expect(result.sourceRecord.rawExcerpt).toContain("LANDING_PARTY");
  });
});

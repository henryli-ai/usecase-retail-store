import { render, screen } from "@testing-library/react";
import { CableCompanyTable } from "@/components/cable-company-table";

describe("CableCompanyTable", () => {
  it("renders company rows with source links", () => {
    render(
      <CableCompanyTable
        rows={[
          {
            id: "1",
            companyId: "c1",
            companySlug: "chunghwa-telecom",
            companyName: "Chunghwa Telecom",
            legalName: null,
            country: "Taiwan",
            listedStatus: "LISTED",
            exchange: "TWSE",
            ticker: "2412",
            website: null,
            role: "LANDING_PARTY",
            notes: null,
            sourceUrl: "https://example.com",
            sourceLabel: "Mock Source",
            sourceConfidence: "HIGH",
            lastVerifiedAt: "2026-04-10T00:00:00.000Z"
          }
        ]}
      />
    );

    expect(screen.getByText("Chunghwa Telecom")).toBeInTheDocument();
    expect(screen.getByText("Mock Source")).toBeInTheDocument();
  });
});

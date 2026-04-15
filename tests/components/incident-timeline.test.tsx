import { render, screen } from "@testing-library/react";
import { IncidentTimeline } from "@/components/incident-timeline";

describe("IncidentTimeline", () => {
  it("renders incident summary and source", () => {
    render(
      <IncidentTimeline
        incidents={[
          {
            id: "1",
            cableId: "cable-1",
            cableSlug: "tse-1",
            cableName: "TSE-1",
            title: "Taiwan to Singapore packet loss burst",
            summary: "Packet loss exceeded alert thresholds.",
            incidentType: "PACKET_LOSS",
            severity: "HIGH",
            status: "MONITORING",
            startedAt: "2026-04-08T22:00:00.000Z",
            detectedAt: "2026-04-08T22:05:00.000Z",
            resolvedAt: null,
            locationText: "Taiwan -> Singapore",
            sourceUrl: "https://example.com",
            sourceLabel: "Mock Feed",
            sourceConfidence: "MEDIUM"
          }
        ]}
      />
    );

    expect(screen.getByText("台灣至新加坡封包遺失突增")).toBeInTheDocument();
    expect(screen.getByText("查看來源：Mock Feed")).toBeInTheDocument();
    expect(screen.getByText("查看電纜")).toBeInTheDocument();
  });
});

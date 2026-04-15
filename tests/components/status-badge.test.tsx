import { render, screen } from "@testing-library/react";
import { StatusBadge } from "@/components/status-badge";

describe("StatusBadge", () => {
  it("renders human-readable text", () => {
    render(<StatusBadge value="AFFECTED" />);
    expect(screen.getByText("受影響")).toBeInTheDocument();
  });
});

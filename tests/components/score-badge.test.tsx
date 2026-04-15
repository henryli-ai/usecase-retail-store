import { render, screen } from "@testing-library/react";
import { ScoreBadge } from "@/components/score-badge";

describe("ScoreBadge", () => {
  it("renders score and band", () => {
    render(<ScoreBadge score={72} band="YELLOW" />);
    expect(screen.getByText("72 分 / 黃燈")).toBeInTheDocument();
  });
});

import { render, screen } from "@testing-library/react";
import { Metrics } from "./Metrics";

it("renders metrics page", () => {
  render(<Metrics />);
  expect(screen.getByRole("heading", { name: "Metrics" })).toBeInTheDocument();
  expect(screen.getByText("Weekly throughput")).toBeInTheDocument();
});

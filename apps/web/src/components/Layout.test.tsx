import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Layout } from "./Layout";

it("renders layout", () => {
  render(<MemoryRouter><Layout><div>hello</div></Layout></MemoryRouter>);
  expect(screen.getByText("hello")).toBeInTheDocument();
});

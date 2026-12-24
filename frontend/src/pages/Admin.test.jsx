import { fireEvent, render, screen, within } from "@testing-library/react";
import API from "../api/api";
import Admin from "./Admin";

jest.mock("../components/Navbar.jsx", () => () => null);
jest.mock("../api/api", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));

const violations = [
  {
    _id: "violation-1",
    vehicleNumber: "AA11AA1111",
    violationType: "Overspeeding, Signal Jumping, No Helmet",
    violationTypes: ["Overspeeding", "Signal Jumping", "No Helmet"],
    fineAmount: 3500,
  },
  {
    _id: "violation-2",
    vehicleNumber: "BB22BB2222",
    violationType: "Overspeeding, Drunken Driving",
    violationTypes: ["Overspeeding", "Drunken Driving"],
    fineAmount: 11000,
  },
];

describe("Admin violation analytics", () => {
  beforeEach(() => {
    API.get.mockResolvedValue({ data: { data: violations } });
  });

  test("counts and filters individual violation categories in multi-violation records", async () => {
    render(<Admin />);

    const firstRecord = await screen.findByRole("row", {
      name: /AA11AA1111/,
    });
    expect(firstRecord).toBeTruthy();

    const summary = screen.getByRole("region", {
      name: "Administration summary",
    });
    const violationTypeCard = within(summary)
      .getByText("Violation types")
      .closest("article");
    expect(within(violationTypeCard).getByText("4")).toBeTruthy();

    const typeFilter = screen.getByRole("combobox", {
      name: "Filter by violation type",
    });
    expect(
      within(typeFilter).getByRole("option", { name: "No Helmet" })
    ).toBeTruthy();
    fireEvent.change(typeFilter, { target: { value: "No Helmet" } });

    expect(screen.getByRole("row", { name: /AA11AA1111/ })).toBeTruthy();
    expect(screen.queryByRole("row", { name: /BB22BB2222/ })).toBeNull();
  });
});

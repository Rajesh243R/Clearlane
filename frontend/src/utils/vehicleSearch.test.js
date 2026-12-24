import {
  normalizeVehicleNumber,
  parseVehicleNumberSearch,
} from "./vehicleSearch";

test("normalizes vehicle numbers with spaces and hyphens", () => {
  expect(normalizeVehicleNumber("ka 46-fj 4455")).toBe("KA46FJ4455");
});

test("parses multiple vehicle numbers separated by newlines, commas, or semicolons", () => {
  expect(
    [...parseVehicleNumberSearch("ka 46 fj 4455,\nMH-12-AB-1234; DL 8C A 1234")]
  ).toEqual(["KA46FJ4455", "MH12AB1234", "DL8CA1234"]);
});

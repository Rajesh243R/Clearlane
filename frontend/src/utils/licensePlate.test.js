import { extractIndianLicensePlate } from "./licensePlate";

describe("extractIndianLicensePlate", () => {
  test("formats a standard plate read across OCR words", () => {
    expect(extractIndianLicensePlate("Vehicle UP 32 AB 1234")).toBe("UP32 AB 1234");
  });

  test("recognizes Bharat series plates", () => {
    expect(extractIndianLicensePlate("22 BH 1234 AA")).toBe("22 BH 1234 AA");
  });

  test("does not return unrelated text as a plate", () => {
    expect(extractIndianLicensePlate("Traffic Police Vehicle")).toBe("");
  });
});
